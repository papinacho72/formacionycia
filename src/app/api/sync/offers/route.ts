import { apiError, apiJson, readJsonBody } from "@/lib/api";
import {
  actionOf,
  asRecord,
  flag,
  idOf,
  isoDate,
  list,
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
  const offer = asRecord(payload.offer) ?? asRecord(payload.data) ?? payload;
  const id = idOf(offer);
  if (!id) return apiError({ id: "Falta el id de la oferta." }, 422);

  const table = supabase.from("fyc_offers");

  if (action === "delete") {
    const { error } = await table.delete().eq("id", id);
    if (error) return apiError({ _: "No se pudo eliminar la oferta." }, 502);
    return apiJson({ ok: true, resource: "offers", action, id });
  }

  if (action === "publish" || action === "unpublish") {
    const { error } = await table
      .update({ active: action === "publish", updated_at: nowIso() })
      .eq("id", id);
    if (error) return apiError({ _: "No se pudo cambiar el estado de la oferta." }, 502);
    return apiJson({ ok: true, resource: "offers", action, id });
  }

  if (action !== "upsert") {
    return apiError({ action: "Acción no soportada. Usa upsert, publish, unpublish o delete." }, 422);
  }

  const title = text(pick(offer, "title", "titulo"), 200);
  const company = text(pick(offer, "company", "empresa"), 160);
  if (!title) return apiError({ title: "Falta el título de la oferta." }, 422);
  if (!company) return apiError({ company: "Falta la empresa de la oferta." }, 422);

  const seats = num(pick(offer, "seats", "plazas"), 1);
  if (seats < 1) return apiError({ seats: "La oferta debe tener al menos una plaza." }, 422);

  const row = {
    id,
    title,
    company,
    company_type: text(pick(offer, "companyType", "company_type"), 80) || "Empresa",
    municipality: text(pick(offer, "municipality", "municipio"), 120),
    mode: text(pick(offer, "mode", "modalidad"), 40) || "Presencial",
    type: text(pick(offer, "type", "tipo"), 60) || "Junior",
    area: text(pick(offer, "area", "area"), 80) || "Desarrollo Web & IA",
    duration: text(pick(offer, "duration", "duracion"), 120),
    schedule: text(pick(offer, "schedule", "jornada"), 160),
    start_date: text(pick(offer, "startDate", "start_date"), 80),
    compensation: text(pick(offer, "compensation", "compensacion"), 160),
    description: text(pick(offer, "description", "descripcion"), 8_000),
    responsibilities: list(pick(offer, "responsibilities", "responsabilidades")),
    requirements: list(pick(offer, "requirements", "requisitos")),
    extras: list(pick(offer, "extras", "extras")),
    published_at: isoDate(pick(offer, "publishedAt", "published_at")),
    seats,
    featured: flag(pick(offer, "featured", "destacada")),
    active: flag(pick(offer, "active", "activa"), true),
    updated_at: nowIso(),
  };

  const { error } = await supabase
    .from("fyc_offers")
    .upsert(row, { onConflict: "id" });

  if (error) return apiError({ _: "No se pudo guardar la oferta." }, 502);

  return apiJson({ ok: true, resource: "offers", action, id }, 201);
}
