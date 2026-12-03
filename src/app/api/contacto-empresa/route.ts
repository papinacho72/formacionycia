import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { isProbablySpamBot } from "@/lib/email";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { getSupabaseServer } from "@/lib/supabase";
import { validateContactoEmpresa } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface StoredContacto {
  id: string;
  empresa: string;
  nombre: string;
  email: string;
  tipo: string;
  mensaje: string;
  createdAt: string;
}

const globalForContactos = globalThis as unknown as {
  __fycContactosEmpresa?: StoredContacto[];
};

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`empresas:${clientKey(request.headers)}`, 3, 5 * 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const parsed = await readJsonBody(request, 24_000);
  if (!parsed.ok) return parsed.response;

  const body = parsed.value as Record<string, unknown> | null;
  if (isProbablySpamBot(body?.website)) {
    return apiJson({ ok: true, message: "Solicitud recibida." });
  }

  const validation = validateContactoEmpresa(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase.from("fyc_leads_alliances").insert({
      company: validation.data.empresa,
      contact_name: validation.data.nombre,
      email: validation.data.email,
      organization_type: validation.data.tipo,
      message: validation.data.mensaje,
      status: "new",
    });
    if (error) {
      console.error("[empresas] Supabase insert failed", error.code);
      return apiError(
        { _: "No hemos podido registrar la solicitud. Inténtalo en unos minutos." },
        502,
      );
    }
  } else {
    globalForContactos.__fycContactosEmpresa ??= [];
    globalForContactos.__fycContactosEmpresa.push({
      id: crypto.randomUUID(),
      ...validation.data,
      createdAt: new Date().toISOString(),
    });
  }

  return apiJson({
    ok: true,
    message:
      "Solicitud recibida. Te escribimos en menos de 48 horas laborables para agendar una llamada de 30 minutos.",
  });
}
