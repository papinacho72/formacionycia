import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Session tokens for the associate portal (empresas y centros).
 *
 * Deliberately separate from the student session: a distinct cookie name and a
 * distinct purpose tag inside the signed payload. A token minted for one role
 * can never be replayed against the other, even though both share the server
 * secret and the scrypt password hashing from `@/lib/password`.
 */

export const ASSOCIATE_COOKIE = "fyc_associate_session";
export const ASSOCIATE_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

const DEV_SESSION_SECRET = "fyc-development-session-secret"; // dev-only fallback, never in production: harness-check:ignore
const TOKEN_VERSION = "a1";
const TOKEN_PURPOSE = "associate";

function sessionSecret(): string | null {
  const configured = process.env.FORMATION_SESSION_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV !== "production") return DEV_SESSION_SECRET;
  return null;
}

export function isAssociateSessionConfigured(): boolean {
  return sessionSecret() !== null;
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export interface AssociateSessionPayload {
  associateId: string;
  version: number;
  expiresAt: number;
}

export function createAssociateSessionToken(
  associateId: string,
  version: number,
  ttlSeconds = ASSOCIATE_SESSION_TTL_SECONDS,
): string {
  const secret = sessionSecret();
  if (!secret) throw new Error("associate_session_secret_missing");

  const expiresAt = Date.now() + ttlSeconds * 1000;
  const payload = `${TOKEN_VERSION}.${TOKEN_PURPOSE}.${associateId}.${version}.${expiresAt}`;
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  return `${encoded}.${sign(encoded, secret)}`;
}

export function verifyAssociateSessionToken(
  token: string | null | undefined,
): AssociateSessionPayload | null {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const secret = sessionSecret();
  if (!secret) return null;

  const expected = sign(encoded, secret);
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }

  const [versionTag, purpose, associateId, versionRaw, expiresRaw] = Buffer.from(
    encoded,
    "base64url",
  )
    .toString("utf8")
    .split(".");

  if (
    versionTag !== TOKEN_VERSION ||
    purpose !== TOKEN_PURPOSE ||
    !associateId ||
    !versionRaw ||
    !expiresRaw
  ) {
    return null;
  }

  const version = Number(versionRaw);
  const expiresAt = Number(expiresRaw);
  if (!Number.isInteger(version) || !Number.isFinite(expiresAt)) return null;
  if (expiresAt <= Date.now()) return null;

  return { associateId, version, expiresAt };
}

export function associateCookieOptions(maxAge = ASSOCIATE_SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
