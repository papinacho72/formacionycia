import { readAssociateFromRequest } from "@/lib/associate-session";
import { createAssociateOffer, setAssociateOfferEstado } from "@/lib/associate-store";
import { validateOfertaAsociada } from "@/lib/associate-validation";
import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`asociados-ofertas:${clientKey(request.headers)}`, 12, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const associate = await readAssociateFromRequest(request);
  if (!associate) {
    return apiError({ _: "Inicia sesión como entidad para publicar ofertas." }, 401);
  }

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateOfertaAsociada(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const created = await createAssociateOffer(associate, validation.data);
  if (!created.ok) {
    return apiError({ _: "No hemos podido guardar la vacante. Inténtalo de nuevo." }, 502);
  }

  const body = parsed.value as Record<string, unknown>;
  if (body.estado === "review") {
    const submitted = await setAssociateOfferEstado(associate, created.value.id, "review");
    if (submitted.ok) {
      return apiJson(
        {
          ok: true,
          offer: submitted.value,
          message: "Vacante enviada a revisión. La verás publicada en /ofertas al aprobarse.",
        },
        201,
      );
    }
  }

  return apiJson(
    {
      ok: true,
      offer: created.value,
      message: "Borrador guardado. Envíalo a revisión cuando esté listo.",
    },
    201,
  );
}
