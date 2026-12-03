import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { POST as unlock } from "@/app/api/unlock/route";
import { resetRateLimits } from "@/lib/rate-limit";
import {
  createAccessToken,
  isSiteLockEnabled,
  resetSiteLockCacheForTests,
  resolveSiteLock,
  SITE_LOCK_COOKIE,
  verifyAccessToken,
} from "@/lib/site-lock";

function unlockRequest(password: unknown, forwarded = "10.10.0.1"): Request {
  return new Request("http://localhost:3000/api/unlock", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": forwarded,
    },
    body: JSON.stringify({ password }),
  });
}

beforeEach(() => {
  resetRateLimits();
  resetSiteLockCacheForTests();
  delete process.env.SITE_LOCK_ENABLED;
  delete process.env.SITE_ACCESS_PASSWORD;
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
});

afterEach(() => {
  delete process.env.SITE_LOCK_ENABLED;
  delete process.env.SITE_ACCESS_PASSWORD;
});

describe("estado del cortafuegos", () => {
  it("bloquea por defecto cuando no hay configuración", async () => {
    expect(isSiteLockEnabled()).toBe(true);
    await expect(resolveSiteLock()).resolves.toBe(true);
  });

  it("respeta SITE_LOCK_ENABLED=false para abrir el sitio", async () => {
    process.env.SITE_LOCK_ENABLED = "false";
    expect(isSiteLockEnabled()).toBe(false);
    await expect(resolveSiteLock()).resolves.toBe(false);
  });

  it("respeta SITE_LOCK_ENABLED=true como override explícito", async () => {
    process.env.SITE_LOCK_ENABLED = "true";
    await expect(resolveSiteLock()).resolves.toBe(true);
  });
});

describe("tokens de acceso", () => {
  it("crea y verifica un token firmado", async () => {
    const token = await createAccessToken("clave-segura", 60);
    await expect(verifyAccessToken(token, "clave-segura")).resolves.toBe(true);
  });

  it("rechaza una contraseña distinta o un token manipulado", async () => {
    const token = await createAccessToken("clave-segura", 60);
    await expect(verifyAccessToken(token, "otra-clave")).resolves.toBe(false);
    await expect(verifyAccessToken(`${token}x`, "clave-segura")).resolves.toBe(false);
    await expect(verifyAccessToken(undefined, "clave-segura")).resolves.toBe(false);
  });

  it("rechaza un token caducado", async () => {
    const token = await createAccessToken("clave-segura", -5);
    await expect(verifyAccessToken(token, "clave-segura")).resolves.toBe(false);
  });
});

describe("POST /api/unlock", () => {
  it("devuelve 503 cuando no hay contraseña configurada", async () => {
    const response = await unlock(unlockRequest("lo-que-sea"));
    expect(response.status).toBe(503);
  });

  it("devuelve 401 con una clave incorrecta", async () => {
    process.env.SITE_ACCESS_PASSWORD = "clave-segura";
    const response = await unlock(unlockRequest("incorrecta"));
    expect(response.status).toBe(401);
  });

  it("emite una cookie HttpOnly con la clave correcta", async () => {
    process.env.SITE_ACCESS_PASSWORD = "clave-segura";
    const response = await unlock(unlockRequest("clave-segura"));
    expect(response.status).toBe(200);
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain(`${SITE_LOCK_COOKIE}=`);
    expect(cookie.toLowerCase()).toContain("httponly");
    const data = (await response.json()) as { ok: boolean };
    expect(data.ok).toBe(true);
  });

  it("limita los intentos por IP", async () => {
    process.env.SITE_ACCESS_PASSWORD = "clave-segura";
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await unlock(unlockRequest("incorrecta", "10.10.0.9"));
      expect(response.status).toBe(401);
    }
    const blocked = await unlock(unlockRequest("clave-segura", "10.10.0.9"));
    expect(blocked.status).toBe(429);
  });
});
