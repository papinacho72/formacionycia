import { cookies } from "next/headers";

import { ASSOCIATE_COOKIE, verifyAssociateSessionToken } from "@/lib/associate-auth";
import { findAssociateById } from "@/lib/associate-store";
import type { Associate } from "@/lib/associate-types";

/**
 * Session resolution for the associate portal.
 *
 * Route handlers use `readAssociateFromRequest` so they stay testable with a
 * plain Request; server components use `getSessionAssociate` with
 * next/headers. It never falls back to the student cookie.
 */

export async function associateFromToken(
  token: string | null | undefined,
): Promise<Associate | null> {
  const payload = verifyAssociateSessionToken(token);
  if (!payload) return null;

  const associate = await findAssociateById(payload.associateId);
  if (!associate || associate.status !== "active") return null;
  if (associate.sessionVersion !== payload.version) return null;
  return associate;
}

export function readAssociateCookie(request: Request): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;

  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    const name = part.slice(0, index).trim();
    if (name !== ASSOCIATE_COOKIE) continue;
    const raw = part.slice(index + 1).trim();
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }
  return null;
}

export async function readAssociateFromRequest(request: Request): Promise<Associate | null> {
  return associateFromToken(readAssociateCookie(request));
}

export async function getSessionAssociate(): Promise<Associate | null> {
  const store = await cookies();
  return associateFromToken(store.get(ASSOCIATE_COOKIE)?.value ?? null);
}
