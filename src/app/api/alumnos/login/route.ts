import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import {
  createStudentSessionToken,
  hashPassword,
  isStudentSessionConfigured,
  STUDENT_COOKIE,
  studentCookieOptions,
  verifyPassword,
} from "@/lib/student-auth";
import { findStudentByEmail, touchStudentLogin } from "@/lib/student-store";
import { toPublicStudent } from "@/lib/student-types";
import { validateLoginAlumno } from "@/lib/student-validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`alumnos-login:${clientKey(request.headers)}`, 8, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  if (!isStudentSessionConfigured()) {
    return apiError(
      { _: "El acceso de alumnos no está configurado (FORMATION_SESSION_SECRET)." },
      503,
    );
  }

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateLoginAlumno(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const student = await findStudentByEmail(validation.data.email);

  // Always spend comparable work on unknown emails to avoid a timing oracle.
  const passwordOk = student
    ? await verifyPassword(validation.data.password, student.passwordHash)
    : (await hashPassword(validation.data.password), false);

  if (!student || !passwordOk) {
    return apiError({ _: "Correo o contraseña incorrectos." }, 401);
  }

  if (student.status !== "active") {
    return apiError({ _: "Tu cuenta está suspendida. Escríbenos si crees que es un error." }, 403);
  }

  await touchStudentLogin(student.id);
  const token = createStudentSessionToken(student.id, student.sessionVersion);
  const response = apiJson({
    ok: true,
    student: toPublicStudent(student),
    redirect: "/mi-campus",
    message: "Sesión iniciada.",
  });
  response.cookies.set(STUDENT_COOKIE, token, studentCookieOptions());
  return response;
}
