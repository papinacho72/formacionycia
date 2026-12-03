import { createHash, timingSafeEqual } from "node:crypto";

import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import {
  createAccessToken,
  getSiteAccessPassword,
  SITE_LOCK_COOKIE,
  SITE_LOCK_TTL_SECONDS,
} from "@/lib/site-lock";

export const dynamic = "force-dynamic";

function safeEqual(left: string, right: string): boolean {
  const a = createHash("sha256").update(left).digest();
  const b = createHash("sha256").update(right).digest();
  return timingSafeEqual(a, b);
}

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`unlock:${clientKey(request.headers)}`, 5, 10 * 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const expected = getSiteAccessPassword();
  if (!expected) {
    return apiError(
      { _: "El acceso privado no está configurado. Define SITE_ACCESS_PASSWORD." },
      503,
    );
  }

  const parsed = await readJsonBody(request, 2_000);
  if (!parsed.ok) return parsed.response;

  const body = parsed.value as Record<string, unknown> | null;
  const password = typeof body?.password === "string" ? body.password : "";
  if (!password) {
    return apiError({ password: "Introduce la clave de acceso." }, 422);
  }

  if (!safeEqual(password.slice(0, 300), expected)) {
    return apiError({ password: "La clave no es correcta." }, 401);
  }

  const token = await createAccessToken(expected);
  const response = apiJson({ ok: true, message: "Acceso concedido." });
  response.cookies.set({
    name: SITE_LOCK_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SITE_LOCK_TTL_SECONDS,
  });
  return response;
}
