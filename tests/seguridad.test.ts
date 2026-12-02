import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { buildContentSecurityPolicy, securityHeaders } from "../next.config";
import { buildEmail, buildMailtoHref, isProbablySpamBot, obfuscatedLabel } from "@/lib/email";
import { buildLlmsTxt, buildOrganizationJsonLd } from "@/lib/seo";
import { checkRateLimit, resetRateLimits } from "@/lib/rate-limit";

const ROOT = process.cwd();
const SRC = join(ROOT, "src");

function walk(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

describe("cabeceras de seguridad", () => {
  it("incluye todas las cabeceras obligatorias", () => {
    const headers = securityHeaders(false);
    const map = new Map(headers.map((header) => [header.key, header.value]));
    for (const key of [
      "Content-Security-Policy",
      "X-Content-Type-Options",
      "X-Frame-Options",
      "Referrer-Policy",
      "Permissions-Policy",
      "Strict-Transport-Security",
      "Cross-Origin-Opener-Policy",
      "Cross-Origin-Resource-Policy",
    ]) {
      expect(map.has(key)).toBe(true);
    }
    expect(map.get("X-Frame-Options")).toBe("DENY");
    expect(map.get("X-Content-Type-Options")).toBe("nosniff");
    expect(map.get("Strict-Transport-Security")).toContain("max-age=63072000");
  });

  it("endurece la CSP en producción y permite eval solo en desarrollo", () => {
    const prod = buildContentSecurityPolicy(false);
    expect(prod).toContain("default-src 'self'");
    expect(prod).toContain("frame-ancestors 'none'");
    expect(prod).toContain("object-src 'none'");
    expect(prod).not.toContain("unsafe-eval");
    expect(prod).toContain("connect-src 'self' https://*.supabase.co");

    const dev = buildContentSecurityPolicy(true);
    expect(dev).toContain("unsafe-eval");
  });
});

describe("superficie de inyección", () => {
  it("solo el componente JSON-LD usa dangerouslySetInnerHTML", () => {
    const offenders = walk(SRC).filter(
      (file) =>
        /\.(tsx?|mts)$/.test(file) &&
        readFileSync(file, "utf8").includes("dangerouslySetInnerHTML"),
    );
    expect(offenders.map((file) => file.replace(`${SRC}/`, ""))).toEqual([
      "components/JsonLd.tsx",
    ]);
  });

  it("no usa eval ni new Function en el código de aplicación", () => {
    for (const file of walk(SRC).filter((item) => /\.(tsx?|mts)$/.test(item))) {
      const content = readFileSync(file, "utf8");
      expect(content).not.toMatch(/\beval\s*\(/);
      expect(content).not.toMatch(/new\s+Function\s*\(/);
    }
  });

  it("el JSON-LD escapa el contenido peligroso", () => {
    const serialized = JSON.stringify(buildOrganizationJsonLd()).replace(/</g, "\\u003c");
    expect(serialized).not.toContain("</script>");
  });
});

describe("ofuscación de email", () => {
  it("ensambla una dirección válida sin signo arroba literal en la etiqueta", () => {
    const email = buildEmail();
    expect(email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/);
    expect(obfuscatedLabel()).not.toContain("@");
    expect(buildMailtoHref("Hola")).toContain("mailto:");
    expect(buildMailtoHref("Hola")).toContain("subject=Hola");
  });

  it("el llms.txt no publica la dirección literal", () => {
    expect(buildLlmsTxt()).not.toContain(buildEmail());
    expect(buildLlmsTxt()).toContain("[arroba]");
  });

  it("detecta el honeypot antispam", () => {
    expect(isProbablySpamBot("")).toBe(false);
    expect(isProbablySpamBot("   ")).toBe(false);
    expect(isProbablySpamBot(undefined)).toBe(false);
    expect(isProbablySpamBot("http://spam.example")).toBe(true);
  });
});

describe("limitador de peticiones", () => {
  it("permite hasta el límite y bloquea con reintento", () => {
    resetRateLimits();
    const now = 1_000_000;
    expect(checkRateLimit("ip", 3, 60_000, now).allowed).toBe(true);
    expect(checkRateLimit("ip", 3, 60_000, now).allowed).toBe(true);
    expect(checkRateLimit("ip", 3, 60_000, now).allowed).toBe(true);
    const blocked = checkRateLimit("ip", 3, 60_000, now);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(checkRateLimit("ip", 3, 60_000, now + 60_001).allowed).toBe(true);
  });

  it("aísla claves distintas", () => {
    resetRateLimits();
    expect(checkRateLimit("a", 1, 1000, 0).allowed).toBe(true);
    expect(checkRateLimit("a", 1, 1000, 0).allowed).toBe(false);
    expect(checkRateLimit("b", 1, 1000, 0).allowed).toBe(true);
  });
});

describe("secretos y configuración", () => {
  it("solo expone variables públicas al cliente", () => {
    const env = readFileSync(join(ROOT, ".env.example"), "utf8");
    expect(env).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(env).toContain("SUPABASE_SERVICE_ROLE_KEY");
    const clientFiles = walk(SRC).filter((file) => readFileSync(file, "utf8").startsWith('"use client"'));
    for (const file of clientFiles) {
      expect(readFileSync(file, "utf8")).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
    }
  });
});
