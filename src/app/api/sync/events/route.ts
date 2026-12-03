import { apiError, apiJson, readJsonBody } from "@/lib/api";
import {
  actionOf,
  asRecord,
  clockTime,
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
  const event = asRecord(payload.event) ?? asRecord(payload.data) ?? payload;
  const id = idOf(event);
  if (!id) return apiError({ id: "Falta el id del evento." }, 422);

  const table = supabase.from("fyc_events");

  if (action === "delete") {
    const { error } = await table.delete().eq("id", id);
    if (error) return apiError({ _: "No se pudo eliminar el evento." }, 502);
    return apiJson({ ok: true, resource: "events", action, id });
  }

  if (action === "publish" || action === "unpublish") {
    const { error } = await table
      .update({ published: action === "publish", updated_at: nowIso() })
      .eq("id", id);
    if (error) return apiError({ _: "No se pudo cambiar el estado del evento." }, 502);
    return apiJson({ ok: true, resource: "events", action, id });
  }

  if (action !== "upsert") {
    return apiError({ action: "Acción no soportada. Usa upsert, publish, unpublish o delete." }, 422);
  }

  const title = text(pick(event, "title", "titulo"), 200);
  if (!title) return apiError({ title: "Falta el título del evento." }, 422);

  const seats = Math.max(1, num(pick(event, "seats", "plazas"), 1));
  const seatsAvailable = Math.max(
    0,
    Math.min(seats, num(pick(event, "seatsAvailable", "plazas_libres"), seats)),
  );

  const row = {
    id,
    title,
    type: text(pick(event, "type", "tipo"), 40) || "Meetup",
    event_date: isoDate(pick(event, "date", "fecha")),
    event_time: clockTime(pick(event, "time", "hora")),
    duration: text(pick(event, "duration", "duracion"), 120),
    format: text(pick(event, "format", "formato"), 40) || "Presencial",
    venue: text(pick(event, "venue", "lugar"), 240),
    municipality: text(pick(event, "municipality", "municipio"), 120),
    speakers: list(pick(event, "speakers", "ponentes")),
    description: text(pick(event, "description", "descripcion"), 8_000),
    agenda: list(pick(event, "agenda", "programa"), 800),
    seats,
    seats_available: seatsAvailable,
    level: text(pick(event, "level", "nivel"), 80) || "Todos los niveles",
    price: text(pick(event, "price", "precio"), 40) || "Gratis",
    featured: flag(pick(event, "featured", "destacado")),
    published: flag(pick(event, "published", "publicado"), true),
    updated_at: nowIso(),
  };

  const { error } = await supabase
    .from("fyc_events")
    .upsert(row, { onConflict: "id" });

  if (error) return apiError({ _: "No se pudo guardar el evento." }, 502);

  return apiJson({ ok: true, resource: "events", action, id }, 201);
}
