import { associateCookieOptions, ASSOCIATE_COOKIE } from "@/lib/associate-auth";
import { apiJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(): Promise<Response> {
  const response = apiJson({ ok: true, message: "Sesión de entidad cerrada." });
  response.cookies.set(ASSOCIATE_COOKIE, "", associateCookieOptions(0));
  return response;
}
