import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { getOfertaIds } from "@/lib/data/queries";
import { isProbablySpamBot } from "@/lib/email";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { getSupabaseServer } from "@/lib/supabase";
import { validateCandidatura } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface StoredCandidatura {
  id: string;
  ofertaId: string;
  nombre: string;
  email: string;
  telefono?: string;
  mensaje: string;
  disponibilidad: string;
  createdAt: string;
}

const globalForCandidaturas = globalThis as unknown as {
  __fycCandidaturas?: StoredCandidatura[];
};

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

  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase.from("fyc_applications").insert({
      offer_id: validation.data.ofertaId,
      name: validation.data.nombre,
      email: validation.data.email,
      phone: validation.data.telefono ?? null,
      availability: validation.data.disponibilidad,
      message: validation.data.mensaje,
      status: "new",
    });

    if (error) {
      console.error("[candidaturas] Supabase insert failed", error.code);
      return apiError(
        { _: "No hemos podido guardar la candidatura. Inténtalo en unos minutos." },
        502,
      );
    }
  } else {
    globalForCandidaturas.__fycCandidaturas ??= [];
    globalForCandidaturas.__fycCandidaturas.push({
      id: crypto.randomUUID(),
      ...validation.data,
      createdAt: new Date().toISOString(),
    });
  }

  return apiJson({
    ok: true,
    message:
      "Candidatura recibida. La empresa revisará tu perfil y te responderá en menos de 48 horas laborables.",
  });
}
