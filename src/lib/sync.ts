import { createHash, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import { apiError } from "@/lib/api";
import { getSupabaseServer } from "@/lib/supabase";
import { sanitizeText } from "@/lib/validation";

export type SyncPayload = Record<string, unknown>;

export function getSyncToken(): string | null {
  const raw = process.env.FORMATION_SYNC_TOKEN?.trim();
  return raw && raw.length > 0 ? raw : null;
}

export function readProvidedToken(request: Request): string | null {
  const authorization = request.headers.get("authorization");
  if (authorization) {
    const match = /^Bearer\s+(.+)$/i.exec(authorization.trim());
    if (match?.[1]) return match[1].trim();
  }
  const header = request.headers.get("x-sync-token");
  return header && header.trim().length > 0 ? header.trim() : null;
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Returns an error Response when the request is not authenticated, else null. */
export function requireSyncAuth(request: Request): Response | null {
  const expected = getSyncToken();
  if (!expected) {
    return apiError(
      { _: "La API de sincronización no está configurada (FORMATION_SYNC_TOKEN)." },
      503,
    );
  }

  const provided = readProvidedToken(request);
  if (!provided) {
    return apiError({ _: "Falta el token de sincronización." }, 401);
  }

  if (!timingSafeEqual(digest(provided), digest(expected))) {
    return apiError({ _: "Token de sincronización no válido." }, 401);
  }

  return null;
}

/** Sync writes always need the service role key, never the public anon key. */
export function syncSupabase(): SupabaseClient | null {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return getSupabaseServer();
}

export function syncUnavailable(): Response {
  return apiError(
    {
      _: "Supabase no está configurado para escritura. Define NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.",
    },
    503,
  );
}

export function asRecord(value: unknown): SyncPayload | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  return value as SyncPayload;
}

export function pick(input: SyncPayload, camel: string, snake: string): unknown {
  return input[camel] ?? input[snake];
}

export function text(value: unknown, max = 500): string {
  return sanitizeText(value, max);
}

export function flag(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

export function num(value: unknown, fallback = 0): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function list(value: unknown, max = 500): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => sanitizeText(item, max))
    .filter((item) => item.length > 0);
}

export function modules(value: unknown): Array<Record<string, string>> {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const record = asRecord(item);
    if (!record) return [];
    const titulo = text(pick(record, "title", "titulo"), 200);
    if (!titulo) return [];
    return [
      {
        title: titulo,
        description: text(pick(record, "description", "descripcion"), 4000),
        deliverable: text(pick(record, "deliverable", "entregable"), 400),
        duration: text(pick(record, "duration", "duracion"), 120),
      },
    ];
  });
}

export function actionOf(payload: SyncPayload): string {
  return (text(payload.action, 40).toLowerCase() || "upsert");
}

export function isoDate(
  value: unknown,
  fallback = new Date().toISOString().slice(0, 10),
): string {
  const raw = text(value, 20).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : fallback;
}

export function clockTime(value: unknown, fallback = "18:00"): string {
  const raw = text(value, 20);
  const match = /^(\d{2}):(\d{2})/.exec(raw);
  return match ? `${match[1]}:${match[2]}` : fallback;
}

export function idOf(payload: SyncPayload, camel = "id", snake = "id"): string {
  return text(pick(payload, camel, snake), 180);
}

export function nowIso(): string {
  return new Date().toISOString();
}
