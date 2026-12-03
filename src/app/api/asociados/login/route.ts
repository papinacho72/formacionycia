import {
  associateCookieOptions,
  createAssociateSessionToken,
  ASSOCIATE_COOKIE,
  isAssociateSessionConfigured,
} from "@/lib/associate-auth";
import { findAssociateByEmail, touchAssociateLogin } from "@/lib/associate-store";
import { toPublicAssociate } from "@/lib/associate-types";
import { validateLoginAsociado } from "@/lib/associate-validation";
import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/password";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`asociados-login:${clientKey(request.headers)}`, 8, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  if (!isAssociateSessionConfigured()) {
    return apiError(
      { _: "El acceso de entidades no está configurado (FORMATION_SESSION_SECRET)." },
      503,
    );
  }

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateLoginAsociado(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const associate = await findAssociateByEmail(validation.data.email);

  // Always spend comparable work on unknown emails to avoid a timing oracle.
  const passwordOk = associate
    ? await verifyPassword(validation.data.password, associate.passwordHash)
    : (await hashPassword(validation.data.password), false);

  if (!associate || !passwordOk) {
    return apiError({ _: "Correo o contraseña incorrectos." }, 401);
  }

  if (associate.status !== "active") {
    return apiError(
      { _: "La cuenta de esta entidad está suspendida. Escríbenos si crees que es un error." },
      403,
    );
  }

  await touchAssociateLogin(associate.id);
  const token = createAssociateSessionToken(associate.id, associate.sessionVersion);
  const response = apiJson({
    ok: true,
    associate: toPublicAssociate(associate),
    redirect: "/portal-asociado",
    message: "Sesión de entidad iniciada.",
  });
  response.cookies.set(ASSOCIATE_COOKIE, token, associateCookieOptions());
  return response;
}
