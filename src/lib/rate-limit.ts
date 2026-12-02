interface Bucket {
  count: number;
  resetAt: number;
}

const globalForLimiter = globalThis as unknown as {
  __fycRateBuckets?: Map<string, Bucket>;
};

function buckets(): Map<string, Bucket> {
  globalForLimiter.__fycRateBuckets ??= new Map();
  return globalForLimiter.__fycRateBuckets;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Fixed-window limiter for public form endpoints. Process-local by design;
 * a distributed deployment should swap this for the platform limit.
 */
export function checkRateLimit(
  key: string,
  limit = 5,
  windowMs = 60_000,
  now = Date.now(),
): RateLimitResult {
  const map = buckets();
  const bucket = map.get(key);

  if (!bucket || bucket.resetAt <= now) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (bucket.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count, retryAfterSeconds: 0 };
}

export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "desconocido";
  return headers.get("x-real-ip") ?? "local";
}

export function resetRateLimits(): void {
  buckets().clear();
}
