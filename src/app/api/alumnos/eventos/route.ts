import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { getEventoIds } from "@/lib/data/queries";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { readStudentFromRequest } from "@/lib/student-session";
import { recordEventRegistration } from "@/lib/student-store";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`alumnos-eventos:${clientKey(request.headers)}`, 12, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const student = await readStudentFromRequest(request);
  if (!student) {
    return apiError({ _: "Inicia sesión para inscribirte en un clic." }, 401);
  }

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.value as Record<string, unknown> | null;
  const eventoId = typeof body?.eventoId === "string" ? body.eventoId.trim() : "";
  const allowed = await getEventoIds();
  if (!eventoId || !allowed.includes(eventoId)) {
    return apiError({ eventoId: "El evento seleccionado no existe." }, 422);
  }

  const registration = await recordEventRegistration({
    eventoId,
    name: student.fullName,
    email: student.email,
    municipality: student.municipality,
    studentId: student.id,
  });

  if (!registration.ok) {
    return apiError(
      { _: "No hemos podido confirmar la plaza. Inténtalo en unos minutos." },
      502,
    );
  }

  return apiJson({
    ok: true,
    message: registration.duplicate
      ? "Ya estabas apuntado: la plaza sigue guardada en tu campus."
      : "Plaza reservada. Ya aparece en Mis Eventos dentro de tu campus.",
    eventoId,
  });
}
