import { createAssociate } from "@/lib/associate-store";
import {
  associateCookieOptions,
  createAssociateSessionToken,
  ASSOCIATE_COOKIE,
  isAssociateSessionConfigured,
} from "@/lib/associate-auth";
import { RGPD_ASOCIADO_VERSION, toPublicAssociate } from "@/lib/associate-types";
import { validateRegistroAsociado } from "@/lib/associate-validation";
import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { isProbablySpamBot } from "@/lib/email";
import { hashPassword } from "@/lib/password";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { notifyWebyciaAssociate } from "@/lib/webycia-associate";

export const dynamic = "force-dynamic";

/**
 * Alta de Entidad Asociada. Creates the account with convenio `En validación`,
 * notifies Webycia OS (Supabase row + webhook) and opens the associate portal.
 */
export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`asociados-registro:${clientKey(request.headers)}`, 5, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  if (!isAssociateSessionConfigured()) {
    return apiError(
      { _: "El alta de entidades no está configurada (FORMATION_SESSION_SECRET)." },
      503,
    );
  }

  const parsed = await readJsonBody(request, 24_000);
  if (!parsed.ok) return parsed.response;

  const body = parsed.value as Record<string, unknown> | null;
  if (isProbablySpamBot(body?.website)) {
    return apiJson({ ok: true, message: "Solicitud recibida." }, 201);
  }

  const validation = validateRegistroAsociado(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const passwordHash = await hashPassword(validation.data.password);
  const created = await createAssociate({
    razonSocial: validation.data.razonSocial,
    nombreComercial: validation.data.nombreComercial,
    cif: validation.data.cif,
    tipoEntidad: validation.data.tipoEntidad,
    municipio: validation.data.municipio,
    personaContacto: validation.data.personaContacto,
    email: validation.data.email,
    telefono: validation.data.telefono,
    passwordHash,
    modalidades: validation.data.modalidades,
    sede: validation.data.sede,
    aulas: validation.data.aulas,
    rgpdAcceptedAt: new Date().toISOString(),
    rgpdVersion: RGPD_ASOCIADO_VERSION,
  });

  if (!created.ok) {
    if (created.error === "conflict") {
      return apiError(
        { email: "Ya existe una entidad con este correo. Inicia sesión." },
        409,
      );
    }
    return apiError(
      { _: "No hemos podido registrar tu entidad. Inténtalo en unos minutos." },
      502,
    );
  }

  const associate = created.value;
  await notifyWebyciaAssociate({
    type: "associate.registered",
    associate: toPublicAssociate(associate),
  });

  const token = createAssociateSessionToken(associate.id, associate.sessionVersion);
  const response = apiJson(
    {
      ok: true,
      associate: toPublicAssociate(associate),
      redirect: "/portal-asociado",
      message:
        "Solicitud registrada. Tu convenio queda en validación y Webycia OS ha recibido el alta.",
    },
    201,
  );
  response.cookies.set(ASSOCIATE_COOKIE, token, associateCookieOptions());
  return response;
}
