/**
 * Pre-launch firewall ("cortafuegos") configuration and signed access tokens.
 *
 * Lock precedence:
 *   1. `SITE_LOCK_ENABLED=true|false` (explicit environment override).
 *   2. Remote `fyc_settings.site_lock_enabled` managed by Webycia OS.
 *   3. Locked by default until the official opening.
 */

export const SITE_LOCK_COOKIE = "fyc_site_access";
export const SITE_LOCK_SETTING_KEY = "site_lock_enabled";
export const SITE_LOCK_TTL_SECONDS = 7 * 24 * 60 * 60;

const ENCODER = new TextEncoder();
const REMOTE_CACHE_TTL_MS = 15_000;

function envFlag(): boolean | null {
  const raw = process.env.SITE_LOCK_ENABLED?.trim().toLowerCase();
  if (raw === "true") return true;
  if (raw === "false") return false;
  return null;
}

/** Environment-only view of the lock. Defaults to locked. */
export function isSiteLockEnabled(): boolean {
  return envFlag() ?? true;
}

export function getSiteAccessPassword(): string | null {
  const value = process.env.SITE_ACCESS_PASSWORD;
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

interface RemoteCache {
  value: boolean | null;
  at: number;
}

const globalForLock = globalThis as unknown as {
  __fycSiteLockCache?: RemoteCache;
};

function setCache(value: boolean | null, at: number): void {
  globalForLock.__fycSiteLockCache = { value, at };
}

/**
 * Reads the remotely managed lock flag from Supabase (PostgREST) with a short
 * in-process cache. Returns null when Supabase is not configured or the read
 * fails; callers must then fall back to the safe default (locked).
 */
export async function readRemoteSiteLock(): Promise<boolean | null> {
  const now = Date.now();
  const cached = globalForLock.__fycSiteLockCache;
  if (cached && now - cached.at < REMOTE_CACHE_TTL_MS) {
    return cached.value;
  }

  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    setCache(null, now);
    return null;
  }

  try {
    const response = await fetch(
      `${url}/rest/v1/fyc_settings?select=value&key=eq.${SITE_LOCK_SETTING_KEY}&limit=1`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        cache: "no-store",
      },
    );
    if (!response.ok) throw new Error(`status ${response.status}`);

    const rows = (await response.json()) as Array<{ value?: unknown }>;
    const raw = rows[0]?.value;
    const value = raw === "true" ? true : raw === "false" ? false : null;
    setCache(value, now);
    return value;
  } catch {
    setCache(null, now);
    return null;
  }
}

/** Resolves the effective lock state: env override, remote setting, default. */
export async function resolveSiteLock(): Promise<boolean> {
  const explicit = envFlag();
  if (explicit !== null) return explicit;
  const remote = await readRemoteSiteLock();
  return remote ?? true;
}

async function hmacKey(password: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    ENCODER.encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function createAccessToken(
  password: string,
  ttlSeconds = SITE_LOCK_TTL_SECONDS,
): Promise<string> {
  const expires = Date.now() + ttlSeconds * 1000;
  const payload = String(expires);
  const key = await hmacKey(password);
  const signature = await crypto.subtle.sign("HMAC", key, ENCODER.encode(payload));
  return `${payload}.${Buffer.from(new Uint8Array(signature)).toString("base64url")}`;
}

export async function verifyAccessToken(
  token: string | null | undefined,
  password: string | null,
): Promise<boolean> {
  if (!token || !password) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const expires = Number(payload);
  if (!Number.isFinite(expires) || expires <= Date.now()) return false;

  try {
    const key = await hmacKey(password);
    return await crypto.subtle.verify(
      "HMAC",
      key,
      Buffer.from(signature, "base64url"),
      ENCODER.encode(payload),
    );
  } catch {
    return false;
  }
}

export function clearSiteLockCache(): void {
  globalForLock.__fycSiteLockCache = undefined;
}

export function resetSiteLockCacheForTests(): void {
  clearSiteLockCache();
}
