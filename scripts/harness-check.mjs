#!/usr/bin/env node
/**
 * Deterministic factory close-out harness.
 *
 * Validates the critical invariants of this repository in under two seconds,
 * before any commit, push or cross audit. Zero external dependencies.
 *
 * Checks:
 *   1. agents-ceiling   AGENTS.md exists and is <= 8_600 bytes.
 *   2. inventory        feature_list.json is valid JSON and recent (active)
 *                       features have a task document in odd/tasks/ and every
 *                       feature records architectural memory (what/why/where).
 *   3. secrets          No hardcoded API keys, tokens or passwords in src/ or scripts/.
 *   4. environment-urls No local dev hosts, loopback or temporary deploy hosts in src/ or scripts/.
 *
 * Test files and .env.example are exempt from scans. A deliberate exception must
 * carry a `harness-check:ignore` comment on the offending line so it stays reviewable.
 *
 * Usage:
 *   node scripts/harness-check.mjs        # validates the current repository
 *   HARNESS_ROOT=<dir> node scripts/...   # validates a fixture instead
 *
 * Exit codes: 0 when every check passes, 1 when any check fails.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const ROOT = resolve(process.env.HARNESS_ROOT ?? process.cwd());
const MAX_AGENTS_BYTES = 8600;
const TIME_BUDGET_MS = 2000;
const ANSI = {
  green: "\u001B[32m",
  red: "\u001B[31m",
  yellow: "\u001B[33m",
  dim: "\u001B[2m",
  reset: "\u001B[0m",
};

const results = [];
const failures = [];

function pass(id, detail) {
  results.push({ ok: true, id, detail });
}

function fail(id, detail, evidence = []) {
  results.push({ ok: false, id, detail, evidence });
  failures.push(`${id}: ${detail}`);
}

function isFile(path) {
  return existsSync(path) && statSync(path).isFile();
}

function isDir(path) {
  return existsSync(path) && statSync(path).isDirectory();
}

function checkAgentsCeiling() {
  const file = join(ROOT, "AGENTS.md");
  if (!isFile(file)) {
    return fail("agents-ceiling", "AGENTS.md is missing");
  }
  const bytes = statSync(file).size;
  const margin = MAX_AGENTS_BYTES - bytes;
  const detail = `AGENTS.md ${bytes} bytes · margin ${margin} bytes · limit ${MAX_AGENTS_BYTES}`;
  if (bytes > MAX_AGENTS_BYTES) {
    fail("agents-ceiling", `${detail} — over the constitutional ceiling`, [detail]);
  } else {
    pass("agents-ceiling", detail);
  }
}

const ACTIVE_STATUSES = new Set([
  "active",
  "doing",
  "in-progress",
  "in_progress",
  "started",
  "wip",
]);

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036F]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function hasArchitecturalMemory(feature) {
  const memory = feature?.memory;
  if (!memory || typeof memory !== "object" || Array.isArray(memory)) return false;
  if (typeof memory.what !== "string" || memory.what.trim() === "") return false;
  if (typeof memory.why !== "string" || memory.why.trim() === "") return false;
  if (typeof memory.where === "string") return memory.where.trim() !== "";
  if (Array.isArray(memory.where)) {
    return (
      memory.where.length > 0 &&
      memory.where.every((entry) => typeof entry === "string" && entry.trim() !== "")
    );
  }
  return false;
}

function checkInventory() {
  const listFile = join(ROOT, "feature_list.json");
  if (!isFile(listFile)) {
    return pass("inventory", "feature_list.json absent — inventory check skipped");
  }

  let data;
  try {
    data = JSON.parse(readFileSync(listFile, "utf8"));
  } catch (error) {
    return fail("inventory", `feature_list.json is not valid JSON: ${error.message}`);
  }

  const features = Array.isArray(data?.features) ? data.features : [];
  if (features.length === 0) {
    return fail("inventory", "feature_list.json has no features entries");
  }

  const ids = new Set();
  for (const feature of features) {
    if (
      typeof feature?.id !== "string" ||
      typeof feature?.name !== "string" ||
      typeof feature?.status !== "string"
    ) {
      return fail("inventory", "every feature needs string id, name and status");
    }
    if (ids.has(feature.id)) {
      return fail("inventory", `duplicated feature id ${feature.id}`);
    }
    ids.add(feature.id);
  }

  const missingMemory = features
    .filter((feature) => !hasArchitecturalMemory(feature))
    .map((feature) => feature.id);
  if (missingMemory.length > 0) {
    return fail(
      "inventory",
      `features missing architectural memory (what/why/where): ${missingMemory.join(", ")}`,
      missingMemory,
    );
  }

  const tasksDir = join(ROOT, "odd", "tasks");
  if (!isDir(tasksDir)) {
    return pass("inventory", `${features.length} features valid · no odd/tasks/ — linkage skipped`);
  }

  const documents = readdirSync(tasksDir).filter((name) => name.endsWith(".md"));
  if (documents.length === 0) {
    return fail("inventory", "odd/tasks/ exists but holds no task documents");
  }

  const corpus = documents
    .map((name) => readFileSync(join(tasksDir, name), "utf8"))
    .join("\n")
    .toLowerCase();

  const unlinked = features
    .filter((feature) => ACTIVE_STATUSES.has(feature.status.toLowerCase()))
    .filter((feature) => {
      const slug = slugify(feature.name);
      const byId = corpus.includes(feature.id.toLowerCase());
      const bySlug = slug.length > 2 && corpus.includes(slug);
      return !byId && !bySlug;
    })
    .map((feature) => feature.id);

  if (unlinked.length > 0) {
    return fail(
      "inventory",
      `active features without a task entry in odd/tasks/: ${unlinked.join(", ")}`,
      unlinked,
    );
  }

  pass("inventory", `${features.length} features valid · ${documents.length} task documents`);
}

const TEXT_EXTENSIONS = new Set([
  ".cjs",
  ".css",
  ".env",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".sql",
  ".ts",
  ".tsx",
  ".txt",
  ".yaml",
  ".yml",
]);
const SKIP_DIRS = new Set([".git", ".next", ".turbo", "build", "coverage", "dist", "node_modules"]);
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;

function walk(dir, collected = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return collected;
  }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, collected);
    } else if (TEXT_EXTENSIONS.has(extname(entry.name))) {
      collected.push(full);
    }
  }
  return collected;
}

function isExempt(file) {
  const rel = relative(ROOT, file);
  if (rel.endsWith(".env.example")) return true;
  return TEST_FILE.test(rel) || rel.split(/[\\/]/).includes("__tests__");
}

const CREDENTIAL_NAME =
  /([A-Za-z0-9_]*(?:API[_-]?KEY|SERVICE[_-]?ROLE[_-]?KEY|PRIVATE[_-]?KEY|TOKEN|PASSWORD|PASSWD|SECRET)[A-Za-z0-9_]*)/i;

// A value only counts as key material when it cannot be a path, a cookie or a
// human label: no whitespace, not path-like, and mixes letters with digits.
function looksLikeKeyMaterial(value) {
  if (value.length < 12) return false;
  if (/\s/.test(value)) return false;
  if (/^[./]/.test(value)) return false;
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return false;
  return true;
}

function credentialMatch(line) {
  const quoted = /\s*[:=]\s*["']([^"']+)["']/.exec(line);
  if (quoted?.[1] && CREDENTIAL_NAME.test(line) && looksLikeKeyMaterial(quoted[1])) {
    return quoted[0];
  }
  const bare = /\s*=\s*([A-Za-z0-9_\-+=/.]{12,})\s*(?:[;,)]|$)/.exec(line);
  if (bare?.[1] && CREDENTIAL_NAME.test(line) && looksLikeKeyMaterial(bare[1])) {
    return bare[0];
  }
  return null;
}

const SECRET_PATTERNS = [
  ["Stripe live key", new RegExp("\\b[sr]k_" + "live_[A-Za-z0-9]{8,}")],
  ["Supabase secret key", new RegExp("\\bsb_" + "secret_[A-Za-z0-9_-]{8,}")],
  [
    "hardcoded service role credential",
    new RegExp("service_" + "role[\"']?\\s*[:=]\\s*[\"'][A-Za-z0-9._-]{8,}[\"']"),
  ],
  ["literal Bearer token", /Bearer[ \t]+[A-Za-z0-9._-]{20,}/],
  ["AWS access key id", /\bAKIA[0-9A-Z]{16}\b/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{20,}/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  [
    "private key block",
    new RegExp("-{5}BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-{5}"),
  ],
  ["hardcoded credential assignment", credentialMatch],
];

const ENVIRONMENT_PATTERNS = [
  ["hardcoded local URL", new RegExp("\\blocal" + "host\\b")],
  ["hardcoded loopback address", /\b127\.0\.0\.1(?::\d{2,5})?\b/],
  ["hardcoded temporary deploy host", /\.onrender\.com\b/],
];

const IGNORE_MARKER = "harness-check:ignore";

function scan(roots, patterns) {
  const findings = [];
  for (const root of roots) {
    if (!isDir(root)) continue;
    for (const file of walk(root)) {
      if (isExempt(file)) continue;
      const content = readFileSync(file, "utf8");
      const lines = content.split("\n");
      for (const [label, pattern] of patterns) {
        for (let index = 0; index < lines.length; index += 1) {
          const line = lines[index];
          if (line.includes(IGNORE_MARKER)) continue;
          const hit = typeof pattern === "function" ? pattern(line) : pattern.test(line);
          if (!hit) continue;
          findings.push({
            label,
            location: `${relative(ROOT, file)}:${index + 1}`,
            snippet: line.trim().slice(0, 120),
          });
          break;
        }
      }
    }
  }
  return findings;
}

function reportFindings(id, findings) {
  const evidence = findings.map(
    (finding) => `${finding.location} — ${finding.label}: ${finding.snippet}`,
  );
  fail(id, `${findings.length} finding(s)`, evidence);
}

function checkSecrets() {
  const patterns = SECRET_PATTERNS;
  const findings = scan([join(ROOT, "src"), join(ROOT, "scripts")], patterns);
  if (findings.length > 0) {
    return reportFindings("secrets", findings);
  }
  pass("secrets", "no hardcoded credentials in src/ or scripts/");
}

function checkEnvironmentUrls() {
  const findings = scan([join(ROOT, "src"), join(ROOT, "scripts")], ENVIRONMENT_PATTERNS);
  if (findings.length > 0) {
    return reportFindings("environment-urls", findings);
  }
  pass("environment-urls", "no local dev or temporary hosts in src/ or scripts/");
}

function render() {
  const label = `${ANSI.dim}Formación&cia · harness:check${ANSI.reset} ${ANSI.dim}(${ROOT})${ANSI.reset}`;
  console.log(`\n${label}\n`);
  for (const result of results) {
    const tag = result.ok ? `${ANSI.green}PASS${ANSI.reset}` : `${ANSI.red}FAIL${ANSI.reset}`;
    console.log(`  ${tag} ${result.id.padEnd(17)} ${result.detail}`);
    for (const line of result.evidence ?? []) {
      console.log(`       ${ANSI.dim}${line}${ANSI.reset}`);
    }
  }
  console.log("");
  if (failures.length === 0) {
    const elapsed = Date.now() - startedAt;
    console.log(
      `${ANSI.green}OK — ${results.length}/${results.length} invariant groups passed in ${elapsed} ms${ANSI.reset}`,
    );
  } else {
    for (const failure of failures) {
      console.error(`${ANSI.red}BLOCKED — ${failure}${ANSI.reset}`);
    }
  }
}

const startedAt = Date.now();
checkAgentsCeiling();
checkInventory();
checkSecrets();
checkEnvironmentUrls();
render();

if (Date.now() - startedAt > TIME_BUDGET_MS) {
  console.warn(`${ANSI.yellow}Warning: harness exceeded the ${TIME_BUDGET_MS} ms budget${ANSI.reset}`);
}

process.exitCode = failures.length > 0 ? 1 : 0;
