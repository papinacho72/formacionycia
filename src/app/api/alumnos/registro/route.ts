import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { isProbablySpamBot } from "@/lib/email";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import {
  createStudentSessionToken,
  hashPassword,
  isStudentSessionConfigured,
  STUDENT_COOKIE,
  studentCookieOptions,
} from "@/lib/student-auth";
import { createStudent } from "@/lib/student-store";
import { toPublicStudent, RGPD_VERSION } from "@/lib/student-types";
import { validateRegistroAlumno } from "@/lib/student-validation";
import { notifyWebyciaOs } from "@/lib/webycia";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`alumnos-registro:${clientKey(request.headers)}`, 5, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  if (!isStudentSessionConfigured()) {
    return apiError(
      { _: "El registro de alumnos no está configurado (FORMATION_SESSION_SECRET)." },
      503,
    );
  }

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.value as Record<string, unknown> | null;
  if (isProbablySpamBot(body?.website)) {
    return apiJson({ ok: true, message: "Cuenta creada." }, 201);
  }

  const validation = validateRegistroAlumno(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const passwordHash = await hashPassword(validation.data.password);
  const created = await createStudent({
    fullName: validation.data.fullName,
    email: validation.data.email,
    passwordHash,
    municipality: validation.data.municipality,
    profile: validation.data.profile,
    level: validation.data.level,
    areas: validation.data.areas,
    bio: validation.data.bio,
    github: validation.data.github,
    linkedin: validation.data.linkedin,
    rgpdAcceptedAt: new Date().toISOString(),
    rgpdVersion: RGPD_VERSION,
  });

  if (!created.ok) {
    if (created.error === "conflict") {
      return apiError(
        { email: "Ya existe una cuenta con este correo. Inicia sesión." },
        409,
      );
    }
    return apiError(
      { _: "No hemos podido crear tu cuenta. Inténtalo en unos minutos." },
      502,
    );
  }

  const student = created.value;
  await notifyWebyciaOs({ type: "student.registered", student: toPublicStudent(student) });

  const token = createStudentSessionToken(student.id, student.sessionVersion);
  const response = apiJson(
    {
      ok: true,
      student: toPublicStudent(student),
      redirect: "/mi-campus",
      message: "Tu cuenta está lista. Ya formas parte de la comunidad.",
    },
    201,
  );
  response.cookies.set(STUDENT_COOKIE, token, studentCookieOptions());
  return response;
}
