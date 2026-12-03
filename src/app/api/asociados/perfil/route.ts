import { readAssociateFromRequest } from "@/lib/associate-session";
import { updateAssociateFicha } from "@/lib/associate-store";
import { toPublicAssociate } from "@/lib/associate-types";
import { validateFichaAsociado } from "@/lib/associate-validation";
import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { notifyWebyciaAssociate } from "@/lib/webycia-associate";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request): Promise<Response> {
  const limit = checkRateLimit(`asociados-perfil:${clientKey(request.headers)}`, 10, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const associate = await readAssociateFromRequest(request);
  if (!associate) return apiError({ _: "Inicia sesión para editar la ficha." }, 401);

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateFichaAsociado(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const updated = await updateAssociateFicha(associate.id, validation.data);
  if (!updated.ok) {
    return apiError({ _: "No hemos podido guardar la ficha. Inténtalo de nuevo." }, 502);
  }

  await notifyWebyciaAssociate({
    type: "associate.updated",
    associate: toPublicAssociate(updated.value),
  });

  return apiJson({
    ok: true,
    associate: toPublicAssociate(updated.value),
    message: "Ficha de entidad actualizada.",
  });
}
