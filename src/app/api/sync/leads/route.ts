import { apiError, apiJson, readJsonBody } from "@/lib/api";
import {
  asRecord,
  text,
  requireSyncAuth,
  syncSupabase,
  syncUnavailable,
} from "@/lib/sync";

export const dynamic = "force-dynamic";

const STATUSES = ["new", "contacted", "agreement", "discarded"] as const;

export async function GET(request: Request): Promise<Response> {
  const auth = requireSyncAuth(request);
  if (auth) return auth;

  const supabase = syncSupabase();
  if (!supabase) return syncUnavailable();

  const url = new URL(request.url);
  const status = text(url.searchParams.get("status"), 20);
  let query = supabase
    .from("fyc_leads_alliances")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (STATUSES.includes(status as (typeof STATUSES)[number])) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) return apiError({ _: "No se pudieron leer las solicitudes." }, 502);

  return apiJson({ ok: true, leads: data ?? [] });
}

export async function POST(request: Request): Promise<Response> {
  const auth = requireSyncAuth(request);
  if (auth) return auth;

  const supabase = syncSupabase();
  if (!supabase) return syncUnavailable();

  const parsed = await readJsonBody(request, 8_000);
  if (!parsed.ok) return parsed.response;

  const payload = asRecord(parsed.value);
  if (!payload) return apiError({ _: "El cuerpo JSON no es válido." }, 422);

  const id = text(payload.id ?? payload.leadId, 80);
  const status = text(payload.status, 20).toLowerCase();
  if (!id) return apiError({ id: "Falta el id de la solicitud." }, 422);
  if (!STATUSES.includes(status as (typeof STATUSES)[number])) {
    return apiError(
      { status: "Estado no válido. Usa new, contacted, agreement o discarded." },
      422,
    );
  }

  const { error } = await supabase
    .from("fyc_leads_alliances")
    .update({ status })
    .eq("id", id);

  if (error) return apiError({ _: "No se pudo actualizar la solicitud." }, 502);

  return apiJson({ ok: true, resource: "leads", id, status });
}
