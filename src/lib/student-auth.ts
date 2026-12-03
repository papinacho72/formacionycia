import {
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";

/**
 * Password hashing and stateless session tokens for the student portal.
 *
 * Passwords use scrypt with a per-user random salt. Sessions are HMAC-signed
 * payloads stored in an HTTP-only cookie; `session_version` lets the server
 * revoke every existing cookie for a student (password change, moderation).
 */

export const STUDENT_COOKIE = "fyc_student_session";
export const STUDENT_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

const SCRYPT_N = 16_384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;
const SALT_BYTES = 16;
const DEV_SESSION_SECRET = "fyc-development-session-secret";
const TOKEN_VERSION = "v1";

function scryptAsync(password: string, salt: Buffer, keylen: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(
      password,
      salt,
      keylen,
      { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P },
      (error, derived) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(derived);
      },
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const derived = await scryptAsync(password, salt, SCRYPT_KEYLEN);
  return [
    "scrypt",
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt.toString("base64"),
    derived.toString("base64"),
  ].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, nRaw, rRaw, pRaw, saltRaw, hashRaw] = stored.split("$");
  if (scheme !== "scrypt" || !nRaw || !rRaw || !pRaw || !saltRaw || !hashRaw) return false;

  const n = Number(nRaw);
  const r = Number(rRaw);
  const p = Number(pRaw);
  if (n !== SCRYPT_N || r !== SCRYPT_R || p !== SCRYPT_P) return false;

  const salt = Buffer.from(saltRaw, "base64");
  const expected = Buffer.from(hashRaw, "base64");
  if (salt.length === 0 || expected.length === 0) return false;

  try {
    const derived = await scryptAsync(password, salt, expected.length);
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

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
