import { createHmac, timingSafeEqual } from "node:crypto";

export { hashPassword, verifyPassword } from "@/lib/password";

/**
 * Stateless session tokens for the student portal.
 *
 * Sessions are HMAC-signed payloads stored in an HTTP-only cookie;
 * `session_version` lets the server revoke every existing cookie for a student
 * (password change, moderation). Password hashing lives in `@/lib/password` and
 * is re-exported to keep the student API stable.
 */

export const STUDENT_COOKIE = "fyc_student_session";
export const STUDENT_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

const DEV_SESSION_SECRET = "fyc-development-session-secret"; // dev-only fallback, never in production: harness-check:ignore
const TOKEN_VERSION = "v1";

function sessionSecret(): string | null {
  const configured = process.env.FORMATION_SESSION_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV !== "production") return DEV_SESSION_SECRET;
  return null;
}

export function isStudentSessionConfigured(): boolean {
  return sessionSecret() !== null;
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export interface StudentSessionPayload {
  studentId: string;
  version: number;
  expiresAt: number;
}

export function createStudentSessionToken(
  studentId: string,
  version: number,
  ttlSeconds = STUDENT_SESSION_TTL_SECONDS,
): string {
  const secret = sessionSecret();
  if (!secret) throw new Error("student_session_secret_missing");

  const expiresAt = Date.now() + ttlSeconds * 1000;
  const payload = `${TOKEN_VERSION}.${studentId}.${version}.${expiresAt}`;
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  return `${encoded}.${sign(encoded, secret)}`;
}

export function verifyStudentSessionToken(
  token: string | null | undefined,
): StudentSessionPayload | null {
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

  const [versionTag, studentId, versionRaw, expiresRaw] = Buffer.from(
    encoded,
    "base64url",
  )
    .toString("utf8")
    .split(".");

  if (versionTag !== TOKEN_VERSION || !studentId || !versionRaw || !expiresRaw) {
    return null;
  }

  const version = Number(versionRaw);
  const expiresAt = Number(expiresRaw);
  if (!Number.isInteger(version) || !Number.isFinite(expiresAt)) return null;
  if (expiresAt <= Date.now()) return null;

  return { studentId, version, expiresAt };
}

export function studentCookieOptions(maxAge = STUDENT_SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
