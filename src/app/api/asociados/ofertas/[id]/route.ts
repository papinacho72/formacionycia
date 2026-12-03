import { readAssociateFromRequest } from "@/lib/associate-session";
import {
  setAssociateOfferEstado,
  updateAssociateOffer,
} from "@/lib/associate-store";
import {
  OFERTA_ESTADOS,
  OFERTA_ESTADO_LABEL,
  type OfertaEstado,
  toPublicAssociate,
} from "@/lib/associate-types";
import { validateOfertaAsociada } from "@/lib/associate-validation";
import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { notifyWebyciaAssociate } from "@/lib/webycia-associate";

export const dynamic = "force-dynamic";

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: Params): Promise<Response> {
  const limit = checkRateLimit(`asociados-oferta:${clientKey(request.headers)}`, 20, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const associate = await readAssociateFromRequest(request);
  if (!associate) {
    return apiError({ _: "Inicia sesión como entidad para gestionar la vacante." }, 401);
  }

  const { id } = await params;
  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.value as Record<string, unknown> | null;
  if (!body) return apiError({ _: "El cuerpo de la solicitud no es válido." }, 422);

  if (body.estado !== undefined) {
    const estado = typeof body.estado === "string" ? body.estado : "";
    if (!OFERTA_ESTADOS.includes(estado as OfertaEstado)) {
      return apiError({ estado: "Estado de vacante no válido." }, 422);
    }
    const result = await setAssociateOfferEstado(associate, id, estado as OfertaEstado);
    if (!result.ok) {
      if (result.error === "not_found") {
        return apiError({ _: "La vacante no existe o no pertenece a tu entidad." }, 404);
      }
      if (result.error === "invalid_state") {
        return apiError(
          {
            estado:
              estado === "published" && associate.convenioStatus !== "active"
                ? "Tu convenio debe estar activo para publicar. Puedes dejar la vacante en revisión."
                : "Ese cambio de estado no está permitido desde el estado actual.",
          },
          409,
        );
      }
      return apiError({ _: "No hemos podido actualizar la vacante." }, 502);
    }

    if (estado === "published") {
      await notifyWebyciaAssociate({
        type: "associate.offer.published",
        associate: toPublicAssociate(associate),
        offerId: result.value.id,
      });
    }

    return apiJson({
      ok: true,
      offer: result.value,
      message: `Vacante actualizada: ${OFERTA_ESTADO_LABEL[result.value.estado]}.`,
    });
  }

  const validation = validateOfertaAsociada(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const updated = await updateAssociateOffer(associate.id, id, validation.data);
  if (!updated.ok) {
    if (updated.error === "not_found") {
      return apiError(
        { _: "La vacante no existe o ya está publicada y no admite edición." },
        404,
      );
    }
    if (updated.error === "invalid_state") {
      return apiError(
        { _: "Solo puedes editar vacantes en borrador o en revisión." },
        409,
      );
    }
    return apiError({ _: "No hemos podido guardar los cambios." }, 502);
  }

  return apiJson({ ok: true, offer: updated.value, message: "Vacante actualizada." });
}
