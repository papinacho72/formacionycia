import { readAssociateFromRequest } from "@/lib/associate-session";
import { toPublicAssociate } from "@/lib/associate-types";
import { apiError, apiJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const associate = await readAssociateFromRequest(request);
  if (!associate) return apiError({ _: "No hay una sesión de entidad activa." }, 401);
  return apiJson({ ok: true, associate: toPublicAssociate(associate) });
}
