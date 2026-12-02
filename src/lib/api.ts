import { NextResponse } from "next/server";

export interface ApiErrorBody {
  ok: false;
  errors: Record<string, string>;
}

export function apiJson<T extends Record<string, unknown>>(
  body: T,
  status = 200,
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function apiError(
  errors: Record<string, string>,
  status: number,
): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    { ok: false as const, errors },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

const DEFAULT_MAX_BYTES = 20_000;

/**
 * Parses a JSON request body with a hard size limit. Returns a Response on
 * failure so the route can return it directly.
 */
export async function readJsonBody(
  request: Request,
  maxBytes = DEFAULT_MAX_BYTES,
): Promise<{ ok: true; value: unknown } | { ok: false; response: NextResponse }> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return {
      ok: false,
      response: apiError({ _: "Se esperaba application/json." }, 415),
    };
  }

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) {
    return {
      ok: false,
      response: apiError({ _: "La solicitud es demasiado grande." }, 413),
    };
  }

  const text = await request.text();
  if (text.length > maxBytes) {
    return {
      ok: false,
      response: apiError({ _: "La solicitud es demasiado grande." }, 413),
    };
  }

  try {
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch {
    return {
      ok: false,
      response: apiError({ _: "El cuerpo JSON no es válido." }, 400),
    };
  }
}

export function rateLimitResponse(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    {
      ok: false,
      errors: { _: "Demasiadas solicitudes. Inténtalo de nuevo en unos segundos." },
    },
    {
      status: 429,
      headers: {
        "Cache-Control": "no-store",
        "Retry-After": String(retryAfterSeconds),
      },
    },
  );
}
