import { apiJson } from "@/lib/api";
import { STUDENT_COOKIE, studentCookieOptions } from "@/lib/student-auth";

export const dynamic = "force-dynamic";

export async function POST(): Promise<Response> {
  const response = apiJson({ ok: true, message: "Sesión cerrada." });
  response.cookies.set(STUDENT_COOKIE, "", studentCookieOptions(0));
  return response;
}
