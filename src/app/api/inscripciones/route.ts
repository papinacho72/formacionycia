import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { getEventoIds } from "@/lib/data/queries";
import { isProbablySpamBot } from "@/lib/email";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { readStudentFromRequest } from "@/lib/student-session";
import { recordEventRegistration } from "@/lib/student-store";
import { validateInscripcion } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`inscripciones:${clientKey(request.headers)}`, 8, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.value as Record<string, unknown> | null;
  if (isProbablySpamBot(body?.website)) {
    return apiJson({ ok: true, message: "Inscripción confirmada." });
  }

  const validation = validateInscripcion(parsed.value, await getEventoIds());
  if (!validation.ok) return apiError(validation.errors, 422);

  const student = await readStudentFromRequest(request);
  const result = await recordEventRegistration({
    eventoId: validation.data.eventoId,
    name: validation.data.nombre,
    email: validation.data.email,
    municipality: validation.data.municipio,
    studentId: student?.id ?? null,
  });

  if (!result.ok) {
    return apiError(
      { _: "No hemos podido confirmar la plaza. Inténtalo en unos minutos." },
      502,
    );
  }

  return apiJson({
    ok: true,
    linkedToCampus: Boolean(student),
    message: student
      ? "Plaza reservada. Ya aparece en Mis Eventos dentro de tu campus."
      : "Plaza reservada. Te hemos apuntado y recibirás un recordatorio con la ubicación antes del encuentro.",
  });
}
