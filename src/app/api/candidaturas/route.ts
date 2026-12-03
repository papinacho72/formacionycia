import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { getOfertaIds } from "@/lib/data/queries";
import { isProbablySpamBot } from "@/lib/email";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { readStudentFromRequest } from "@/lib/student-session";
import { recordApplication } from "@/lib/student-store";
import { validateCandidatura } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`candidaturas:${clientKey(request.headers)}`, 5, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.value as Record<string, unknown> | null;
  if (isProbablySpamBot(body?.website)) {
    // Silently accept honeypot hits: bots learn nothing from a rejection.
    return apiJson({ ok: true, message: "Candidatura recibida." });
  }

  const validation = validateCandidatura(parsed.value, await getOfertaIds());
  if (!validation.ok) return apiError(validation.errors, 422);

  const student = await readStudentFromRequest(request);
  const result = await recordApplication({
    ofertaId: validation.data.ofertaId,
    name: validation.data.nombre,
    email: validation.data.email,
    phone: validation.data.telefono,
    availability: validation.data.disponibilidad,
    message: validation.data.mensaje,
    studentId: student?.id ?? null,
  });

  if (!result.ok) {
    return apiError(
      { _: "No hemos podido guardar la candidatura. Inténtalo en unos minutos." },
      502,
    );
  }

  return apiJson({
    ok: true,
    linkedToCampus: Boolean(student),
    message: result.duplicate
      ? "Ya tenías una candidatura para esta oferta. La tienes guardada en Mis Candidaturas."
      : "Candidatura recibida. La empresa revisará tu perfil y te responderá en menos de 48 horas laborables.",
  });
}
