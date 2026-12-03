import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { getEventoIds } from "@/lib/data/queries";
import { isProbablySpamBot } from "@/lib/email";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { getSupabaseServer } from "@/lib/supabase";
import { validateInscripcion } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface StoredInscripcion {
  id: string;
  eventoId: string;
  nombre: string;
  email: string;
  municipio: string;
  createdAt: string;
}

const globalForInscripciones = globalThis as unknown as {
  __fycInscripciones?: StoredInscripcion[];
};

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

  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase.from("fyc_registrations").insert({
      event_id: validation.data.eventoId,
      name: validation.data.nombre,
      email: validation.data.email,
      municipality: validation.data.municipio,
      status: "confirmed",
    });
    if (error) {
      console.error("[inscripciones] Supabase insert failed", error.code);
      return apiError(
        { _: "No hemos podido confirmar la plaza. Inténtalo en unos minutos." },
        502,
      );
    }
  } else {
    globalForInscripciones.__fycInscripciones ??= [];
    globalForInscripciones.__fycInscripciones.push({
      id: crypto.randomUUID(),
      ...validation.data,
      createdAt: new Date().toISOString(),
    });
  }

  return apiJson({
    ok: true,
    message:
      "Plaza reservada. Te hemos apuntado y recibirás un recordatorio con la ubicación antes del encuentro.",
  });
}
