import { apiError, apiJson } from "@/lib/api";
import { readStudentFromRequest } from "@/lib/student-session";
import { toPublicStudent } from "@/lib/student-types";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const student = await readStudentFromRequest(request);
  if (!student) return apiError({ _: "No hay una sesión activa." }, 401);
  return apiJson({ ok: true, student: toPublicStudent(student) });
}
