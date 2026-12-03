import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { GET as getSiteLock, POST as postSiteLock } from "@/app/api/sync/site-lock/route";
import { POST as postLeads } from "@/app/api/sync/leads/route";
import { POST as postOffers } from "@/app/api/sync/offers/route";
import { POST as postThreads } from "@/app/api/sync/threads/route";
import {
  clockTime,
  isoDate,
  list,
  modules,
  requireSyncAuth,
} from "@/lib/sync";

function syncRequest(
  url: string,
  body: unknown = {},
  token?: string,
): Request {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return new Request(`http://localhost:3000${url}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  process.env.FORMATION_SYNC_TOKEN = "sync-secret";
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
});

afterEach(() => {
  delete process.env.FORMATION_SYNC_TOKEN;
});

describe("autenticación de la API de sincronización", () => {
  it("rechaza peticiones sin token", () => {
    const response = requireSyncAuth(syncRequest("/api/sync/offers"));
    expect(response?.status).toBe(401);
  });

  it("rechaza un token incorrecto", () => {
    const response = requireSyncAuth(syncRequest("/api/sync/offers", {}, "otro"));
    expect(response?.status).toBe(401);
  });

  it("acepta Bearer y x-sync-token correctos", () => {
    expect(requireSyncAuth(syncRequest("/api/sync/offers", {}, "sync-secret"))).toBeNull();

    const headerRequest = new Request("http://localhost:3000/api/sync/offers", {
      method: "POST",
      headers: { "x-sync-token": "sync-secret" },
    });
    expect(requireSyncAuth(headerRequest)).toBeNull();
  });

  it("falla cerrado si FORMATION_SYNC_TOKEN no está configurado", () => {
    delete process.env.FORMATION_SYNC_TOKEN;
    const response = requireSyncAuth(syncRequest("/api/sync/offers", {}, "cualquiera"));
    expect(response?.status).toBe(503);
  });
});

describe("endpoints de sincronización", () => {
  it("devuelve 401 sin token antes de tocar Supabase", async () => {
    const response = await postOffers(syncRequest("/api/sync/offers"));
    expect(response.status).toBe(401);
  });

  it("devuelve 503 con token válido pero sin Supabase configurado", async () => {
    const response = await postOffers(
      syncRequest("/api/sync/offers", { offer: { id: "x", title: "T", company: "C" } }, "sync-secret"),
    );
    expect(response.status).toBe(503);
  });

  it("protege el cortafuegos y los hilos con el mismo token", async () => {
    expect((await getSiteLock(syncRequest("/api/sync/site-lock", {}, "sync-secret"))).status).toBe(503);
    expect((await postSiteLock(syncRequest("/api/sync/site-lock", { enabled: false }))).status).toBe(401);
    expect(
      (await postThreads(syncRequest("/api/sync/threads", { thread: { title: "T" } }, "sync-secret"))).status,
    ).toBe(503);
    expect((await postLeads(syncRequest("/api/sync/leads", {}, "sync-secret"))).status).toBe(503);
  });
});

describe("normalización de payloads", () => {
  it("normaliza fechas y horas", () => {
    expect(isoDate("2026-12-31")).toBe("2026-12-31");
    expect(isoDate("no-es-fecha")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(clockTime("18:30:00")).toBe("18:30");
    expect(clockTime("sin-hora")).toBe("18:00");
  });

  it("limpia listas y módulos", () => {
    expect(list(["uno", "  dos  ", "", 3])).toEqual(["uno", "dos"]);
    expect(modules([{ title: "Módulo 1", deliverable: "Entrega" }])).toEqual([
      { title: "Módulo 1", description: "", deliverable: "Entrega", duration: "" },
    ]);
    expect(modules("no-array")).toEqual([]);
  });
});
