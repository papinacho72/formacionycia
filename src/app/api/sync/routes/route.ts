import { apiError, apiJson, readJsonBody } from "@/lib/api";
import {
  actionOf,
  asRecord,
  flag,
  idOf,
  list,
  modules,
  nowIso,
  num,
  pick,
  requireSyncAuth,
  syncSupabase,
  syncUnavailable,
  text,
} from "@/lib/sync";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const auth = requireSyncAuth(request);
  if (auth) return auth;

  const supabase = syncSupabase();
  if (!supabase) return syncUnavailable();

  const parsed = await readJsonBody(request, 64_000);
  if (!parsed.ok) return parsed.response;

  const payload = asRecord(parsed.value);
  if (!payload) return apiError({ _: "El cuerpo JSON no es válido." }, 422);

  const action = actionOf(payload);
  const route = asRecord(payload.route) ?? asRecord(payload.data) ?? payload;
  const slug = idOf(route, "slug", "slug");
  if (!slug) return apiError({ slug: "Falta el slug de la ruta." }, 422);

  const table = supabase.from("fyc_routes");

  if (action === "delete") {
    const { error } = await table.delete().eq("slug", slug);
    if (error) return apiError({ _: "No se pudo eliminar la ruta." }, 502);
    return apiJson({ ok: true, resource: "routes", action, slug });
  }

  if (action === "publish" || action === "unpublish") {
    const { error } = await table
      .update({ published: action === "publish", updated_at: nowIso() })
      .eq("slug", slug);
    if (error) return apiError({ _: "No se pudo cambiar el estado de la ruta." }, 502);
    return apiJson({ ok: true, resource: "routes", action, slug });
  }

  if (action !== "upsert") {
    return apiError({ action: "Acción no soportada. Usa upsert, publish, unpublish o delete." }, 422);
  }

  const title = text(pick(route, "title", "titulo"), 200);
  if (!title) return apiError({ title: "Falta el título de la ruta." }, 422);

  const row = {
    slug,
    title,
    area: text(pick(route, "area", "area"), 80) || "Desarrollo Web & IA",
    summary: text(pick(route, "summary", "resumen"), 1_000),
    description: text(pick(route, "description", "descripcion"), 12_000),
    level: text(pick(route, "level", "nivel"), 80) || "Desde cero",
    duration: text(pick(route, "duration", "duracion"), 120),
    hours: Math.max(0, num(pick(route, "hours", "horas"), 0)),
    key_tools: list(pick(route, "keyTools", "herramienta_clave")),
    outcomes: list(pick(route, "outcomes", "resultados"), 800),
    final_project: text(pick(route, "finalProject", "proyecto_final"), 4_000),
    requirements: text(pick(route, "requirements", "requisitos"), 4_000),
    accent: text(pick(route, "accent", "accent"), 20) || "accent",
    modules: modules(pick(route, "modules", "modulos")),
    published: flag(pick(route, "published", "publicada"), true),
    updated_at: nowIso(),
  };

  const { error } = await supabase
    .from("fyc_routes")
    .upsert(row, { onConflict: "slug" });

  if (error) return apiError({ _: "No se pudo guardar la ruta." }, 502);

  return apiJson({ ok: true, resource: "routes", action, slug }, 201);
}
