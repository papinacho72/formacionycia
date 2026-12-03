import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { readStudentFromRequest } from "@/lib/student-session";
import { updateStudentProfile } from "@/lib/student-store";
import { toPublicStudent } from "@/lib/student-types";
import { validatePerfilAlumno } from "@/lib/student-validation";
import { notifyWebyciaOs } from "@/lib/webycia";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request): Promise<Response> {
  const limit = checkRateLimit(`alumnos-perfil:${clientKey(request.headers)}`, 10, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const student = await readStudentFromRequest(request);
  if (!student) return apiError({ _: "Inicia sesión para editar tu perfil." }, 401);

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validatePerfilAlumno(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const updated = await updateStudentProfile(student.id, validation.data);
  if (!updated.ok) {
    return apiError({ _: "No hemos podido guardar tu perfil. Inténtalo de nuevo." }, 502);
  }

  await notifyWebyciaOs({ type: "student.updated", student: toPublicStudent(updated.value) });

  return apiJson({
    ok: true,
    student: toPublicStudent(updated.value),
    message: "Perfil actualizado.",
  });
}
