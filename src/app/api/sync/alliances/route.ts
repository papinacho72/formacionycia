import { apiError, apiJson, readJsonBody } from "@/lib/api";
import {
  actionOf,
  asRecord,
  flag,
  idOf,
  nowIso,
  num,
  pick,
  requireSyncAuth,
  syncSupabase,
  syncUnavailable,
  text,
} from "@/lib/sync";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const auth = requireSyncAuth(request);
  if (auth) return auth;

  const supabase = syncSupabase();
  if (!supabase) return syncUnavailable();

  const { data, error } = await supabase
    .from("fyc_alliances")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) return apiError({ _: "No se pudieron leer las alianzas." }, 502);

  return apiJson({ ok: true, alliances: data ?? [] });
}

export async function POST(request: Request): Promise<Response> {
  const auth = requireSyncAuth(request);
  if (auth) return auth;

  const supabase = syncSupabase();
  if (!supabase) return syncUnavailable();

  const parsed = await readJsonBody(request, 32_000);
  if (!parsed.ok) return parsed.response;

  const payload = asRecord(parsed.value);
  if (!payload) return apiError({ _: "El cuerpo JSON no es válido." }, 422);

  const action = actionOf(payload);
  const alliance = asRecord(payload.alliance) ?? asRecord(payload.data) ?? payload;
  const id = idOf(alliance);
  if (!id) return apiError({ id: "Falta el id de la alianza." }, 422);

  const table = supabase.from("fyc_alliances");

  if (action === "delete") {
    const { error } = await table.delete().eq("id", id);
    if (error) return apiError({ _: "No se pudo eliminar la alianza." }, 502);
    return apiJson({ ok: true, resource: "alliances", action, id });
  }

  if (action === "publish" || action === "unpublish") {
    const { error } = await table
      .update({ active: action === "publish", updated_at: nowIso() })
      .eq("id", id);
    if (error) return apiError({ _: "No se pudo cambiar el estado de la alianza." }, 502);
    return apiJson({ ok: true, resource: "alliances", action, id });
  }

  if (action !== "upsert") {
    return apiError({ action: "Acción no soportada. Usa upsert, publish, unpublish o delete." }, 422);
  }

  const name = text(pick(alliance, "name", "nombre"), 160);
  const type = text(pick(alliance, "type", "tipo"), 60);
  const contribution = text(pick(alliance, "contribution", "aporta"), 2_000);
  if (!name) return apiError({ name: "Falta el nombre de la alianza." }, 422);
  if (!type) return apiError({ type: "Falta el tipo de alianza." }, 422);

  const row = {
    id,
    name,
    type,
    municipality: text(pick(alliance, "municipality", "municipio"), 120),
    contribution,
    active: flag(pick(alliance, "active", "activa"), true),
    sort_order: num(pick(alliance, "sortOrder", "sort_order"), 100),
    updated_at: nowIso(),
  };

  const { error } = await supabase
    .from("fyc_alliances")
    .upsert(row, { onConflict: "id" });

  if (error) return apiError({ _: "No se pudo guardar la alianza." }, 502);

  return apiJson({ ok: true, resource: "alliances", action, id }, 201);
}
