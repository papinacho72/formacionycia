import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const REPO_ROOT = resolve(process.cwd());
const SCRIPT = resolve(REPO_ROOT, "scripts", "harness-check.mjs");
const TEMP_DIRS: string[] = [];

function fixture(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "harness-check-"));
  TEMP_DIRS.push(dir);
  for (const [relative, content] of Object.entries(files)) {
    const target = join(dir, relative);
    mkdirSync(join(target, ".."), { recursive: true });
    writeFileSync(target, content);
  }
  return dir;
}

function runHarness(root: string) {
  const result = spawnSync(process.execPath, [SCRIPT], {
    encoding: "utf8",
    env: { ...process.env, HARNESS_ROOT: root },
    timeout: 10_000,
  });
  return {
    status: result.status ?? -1,
    output: `${result.stdout ?? ""}${result.stderr ?? ""}`,
  };
}

function agentsMdOfSize(bytes: number): string {
  return `# AGENTS.md\n${"a".repeat(bytes)}`;
}

afterAll(() => {
  for (const dir of TEMP_DIRS) rmSync(dir, { recursive: true, force: true });
});

describe("harness:check", () => {
  it("passes on the real repository within the time budget", () => {
    const started = Date.now();
    const { status, output } = runHarness(REPO_ROOT);
    const elapsed = Date.now() - started;

    expect(status, output).toBe(0);
    expect(output).toContain("agents-ceiling");
    expect(output).toMatch(/AGENTS\.md \d+ bytes/);
    expect(elapsed).toBeLessThan(2000);
  });

  it("fails when AGENTS.md exceeds the 8600-byte ceiling", () => {
    const dir = fixture({ "AGENTS.md": agentsMdOfSize(9000) });
    const { status, output } = runHarness(dir);

    expect(status).toBe(1);
    expect(output).toContain("agents-ceiling");
    expect(output).toMatch(/over the constitutional ceiling/);
  });

  it("fails when a feature lacks architectural memory (what/why/where)", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "feature_list.json": JSON.stringify({
        features: [{ id: "F-001", name: "Demo", status: "done" }],
      }),
    });
    const { status, output } = runHarness(dir);

    expect(status).toBe(1);
    expect(output).toContain("inventory");
    expect(output).toContain("architectural memory");
    expect(output).toContain("F-001");
  });

  it("accepts features with complete architectural memory", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "feature_list.json": JSON.stringify({
        features: [
          {
            id: "F-001",
            name: "Demo",
            status: "done",
            memory: { what: "Built", why: "Because", where: ["src/demo.ts"] },
          },
        ],
      }),
    });
    const { status, output } = runHarness(dir);

    expect(status, output).toBe(0);
    expect(output).toContain("inventory");
  });

  it("fails when a hardcoded secret lives in src/", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "src/leak.ts": 'export const STRIPE = "sk_live_1234567890abcdef";\n',
    });
    const { status, output } = runHarness(dir);

    expect(status).toBe(1);
    expect(output).toContain("secrets");
    expect(output).toContain("src/leak.ts");
  });

  it("fails when a temporary or local URL is hardcoded in src/", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "src/config.ts": 'export const API = "http://localhost:3000";\n',
    });
    const { status, output } = runHarness(dir);

    expect(status).toBe(1);
    expect(output).toContain("environment-urls");
    expect(output).toContain("src/config.ts");
  });

  it("fails when localhost appears without an explicit port", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "src/api.ts": 'export const API = "http://localhost/api/hilos";\n',
    });
    const { status, output } = runHarness(dir);

    expect(status).toBe(1);
    expect(output).toContain("environment-urls");
  });

  it("fails on an unquoted credential constant", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "src/env.ts": "const PASSWORD = hunter2hunter2hunter2;\n",
    });
    const { status, output } = runHarness(dir);

    expect(status).toBe(1);
    expect(output).toContain("secrets");
  });

  it("fails on a quoted bare token or a service role key", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "src/t.ts": 'const TOKEN = "abcdefghijklmnopqrstuvwxyz123456";\n',
      "src/j.ts":
        'const SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoic2VydmljZV9yb2xlIn0.c2ln";\n',
      "src/k.ts": 'const privateKey = "MIIEvQIBADANBgkqhkiG9w0BAQEFAASC";\n',
    });
    const { status, output } = runHarness(dir);

    expect(status).toBe(1);
    expect(output).toContain("secrets");
    expect(output).toContain("src/t.ts");
    expect(output).toContain("src/j.ts");
    expect(output).toContain("src/k.ts");
  });

  it("does not flag cookie names or paths that mention credentials", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "src/routes.ts": 'const PASSWORD_RESET_PATH = "/recuperar-contrasena";\n',
      "src/cookies.ts": 'const SESSION_TOKEN_COOKIE = "fyc_associate_session";\n',
    });
    const { status, output } = runHarness(dir);

    expect(status, output).toBe(0);
  });

  it("exempts test files from the secret scan", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "src/leak.test.ts": 'export const S = "sk_live_1234567890abcdef";\n',
    });
    const { status, output } = runHarness(dir);

    expect(status, output).toBe(0);
  });

  it("honours the harness-check:ignore escape hatch", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "src/config.ts": 'export const API = "http://localhost:3000"; // harness-check:ignore\n',
    });
    const { status, output } = runHarness(dir);

    expect(status, output).toBe(0);
  });

  it("stays clean on an empty fixture without secrets or temporary URLs", () => {
    const dir = fixture({
      "AGENTS.md": "# AGENTS.md\n",
      "src/index.ts": 'export const SITE = "https://formacionycia.com";\n',
    });
    const { status, output } = runHarness(dir);

    expect(status, output).toBe(0);
  });
});
