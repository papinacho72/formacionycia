import { listarHilos } from "@/lib/community-store";
import {
  listPublishedAssociateOfferIds,
  listPublishedAssociateOffers,
} from "@/lib/associate-store";
import { ALIADOS } from "@/lib/data/alianzas";
import { EVENTOS } from "@/lib/data/eventos";
import { OFERTAS } from "@/lib/data/ofertas";
import { RUTAS } from "@/lib/data/rutas";
import { getSupabaseServer } from "@/lib/supabase";
import type {
  Aliado,
  Area,
  EmpresaTipo,
  Evento,
  HiloForo,
  Modalidad,
  ModuloRuta,
  Municipio,
  Oferta,
  RespuestaForo,
  RutaFormativa,
  TipoOferta,
} from "@/lib/types";

type Row = Record<string, unknown>;

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return fallback;
  return String(value);
}

function asNumber(value: unknown, fallback = 0): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function asIsoDate(value: unknown): string {
  return asString(value).slice(0, 10);
}

function asTime(value: unknown): string {
  return asString(value).slice(0, 5);
}

function mapOferta(row: Row): Oferta {
  return {
    id: asString(row.id),
    titulo: asString(row.title),
    empresa: asString(row.company),
    empresaTipo: asString(row.company_type) as EmpresaTipo,
    municipio: asString(row.municipality) as Municipio,
    modalidad: asString(row.mode) as Modalidad,
    tipo: asString(row.type) as TipoOferta,
    area: asString(row.area) as Area,
    duracion: asString(row.duration),
    jornada: asString(row.schedule),
    incorporacion: asString(row.start_date),
    compensacion: asString(row.compensation),
    descripcion: asString(row.description),
    responsabilidades: asStringArray(row.responsibilities),
    requisitos: asStringArray(row.requirements),
    extras: asStringArray(row.extras),
    publicada: asIsoDate(row.published_at),
    plazas: asNumber(row.seats, 1),
    destacada: asBoolean(row.featured),
  };
}

function mapEvento(row: Row): Evento {
  return {
    id: asString(row.id),
    titulo: asString(row.title),
    tipo: asString(row.type) as Evento["tipo"],
    fecha: asIsoDate(row.event_date),
    hora: asTime(row.event_time),
    duracion: asString(row.duration),
    formato: asString(row.format) as Evento["formato"],
    lugar: asString(row.venue),
    municipio: asString(row.municipality) as Municipio,
    ponentes: asStringArray(row.speakers),
    descripcion: asString(row.description),
    programa: asStringArray(row.agenda),
    plazas: asNumber(row.seats, 1),
    plazasLibres: asNumber(row.seats_available, 0),
    nivel: asString(row.level) as Evento["nivel"],
    precio: "Gratis",
    destacado: asBoolean(row.featured),
  };
}

function mapModulo(value: unknown): ModuloRuta | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const row = value as Row;
  const titulo = asString(row.title ?? row.titulo);
  if (!titulo) return null;
  return {
    titulo,
    descripcion: asString(row.description ?? row.descripcion),
    entregable: asString(row.deliverable ?? row.entregable),
    duracion: asString(row.duration ?? row.duracion),
  };
}

function mapRuta(row: Row): RutaFormativa {
  const modulos = Array.isArray(row.modules)
    ? row.modules
        .map(mapModulo)
        .filter((modulo): modulo is ModuloRuta => modulo !== null)
    : [];

  return {
    slug: asString(row.slug),
    titulo: asString(row.title),
    area: asString(row.area) as Area,
    resumen: asString(row.summary),
    descripcion: asString(row.description),
    nivel: asString(row.level) as RutaFormativa["nivel"],
    duracion: asString(row.duration),
    horas: asNumber(row.hours),
    herramientaClave: asStringArray(row.key_tools),
    resultados: asStringArray(row.outcomes),
    modulos,
    proyectoFinal: asString(row.final_project),
    requisitos: asString(row.requirements),
    accent: (asString(row.accent) || "accent") as RutaFormativa["accent"],
  };
}

function mapRespuesta(row: Row): RespuestaForo {
  return {
    id: asString(row.id),
    autor: asString(row.author),
    rol: asString(row.role, "Miembro"),
    contenido: asString(row.content),
    fecha: asIsoDate(row.created_at),
  };
}

function mapHilo(row: Row, respuestas: RespuestaForo[]): HiloForo {
  return {
    id: asString(row.id),
    categoriaId: asString(row.category_id),
    titulo: asString(row.title),
    autor: asString(row.author),
    rol: asString(row.role, "Miembro"),
    contenido: asString(row.content),
    fecha: asIsoDate(row.created_at),
    vistas: asNumber(row.views),
    fijado: asBoolean(row.pinned),
    respuestas,
  };
}

function mapAliado(row: Row): Aliado {
  return {
    nombre: asString(row.name),
    tipo: asString(row.type) as Aliado["tipo"],
    municipio: asString(row.municipality) as Municipio,
    aporta: asString(row.contribution),
  };
}

/** Offers from Supabase, or the curated seed when the table is empty/unavailable. */
export async function getOfertas(): Promise<Oferta[]> {
  const supabase = getSupabaseServer();
  const base = await baseOfertas(supabase);
  const associateOffers = await publishedAssociateOfertas();
  return [...associateOffers, ...base];
}

/**
 * Published offers created from `/portal-asociado` are real listings in
 * `/ofertas`: same filters, same detail modal, same application API.
 */
async function publishedAssociateOfertas(): Promise<Oferta[]> {
  try {
    const published = await listPublishedAssociateOffers();
    return published.map(({ offer, companyName }) => ({
      id: offer.id,
      titulo: offer.titulo,
      empresa: companyName,
      empresaTipo: "Entidad asociada",
      municipio: normalizarMunicipio(offer.municipio),
      modalidad: (offer.modalidad as Modalidad) ?? "Presencial",
      tipo: (offer.tipo as TipoOferta) ?? "Junior",
      area: (offer.area as Area) ?? "Desarrollo Web & IA",
      duracion: offer.duracion,
      jornada: offer.jornada,
      incorporacion: offer.incorporacion,
      compensacion: offer.compensacion,
      descripcion: offer.descripcion,
      responsabilidades: offer.responsabilidades,
      requisitos: offer.requisitos,
      extras: [],
      publicada: offer.updatedAt.slice(0, 10),
      plazas: offer.plazas,
      destacada: false,
    }));
  } catch {
    return [];
  }
}

function normalizarMunicipio(value: string): Municipio {
  if (value === "Remoto" || value === "Madrid") return "Madrid / Remoto";
  return value as Municipio;
}

async function baseOfertas(supabase: ReturnType<typeof getSupabaseServer>): Promise<Oferta[]> {
  if (!supabase) return OFERTAS;

  try {
    const { data, error } = await supabase
      .from("fyc_offers")
      .select("*")
      .eq("active", true)
      .order("published_at", { ascending: false });

    if (error) return OFERTAS;
    const rows = (data ?? []) as Row[];
    if (rows.length === 0) return OFERTAS;
    return rows.map(mapOferta).filter((oferta) => oferta.id.length > 0);
  } catch {
    return OFERTAS;
  }
}

export async function getEventos(): Promise<Evento[]> {
  const supabase = getSupabaseServer();
  if (!supabase) return EVENTOS;

  try {
    const { data, error } = await supabase
      .from("fyc_events")
      .select("*")
      .eq("published", true)
      .order("event_date", { ascending: true });

    if (error) return EVENTOS;
    const rows = (data ?? []) as Row[];
    if (rows.length === 0) return EVENTOS;
    return rows.map(mapEvento).filter((evento) => evento.id.length > 0);
  } catch {
    return EVENTOS;
  }
}

export async function getRutas(): Promise<RutaFormativa[]> {
  const supabase = getSupabaseServer();
  if (!supabase) return RUTAS;

  try {
    const { data, error } = await supabase
      .from("fyc_routes")
      .select("*")
      .eq("published", true)
      .order("title", { ascending: true });

    if (error) return RUTAS;
    const rows = (data ?? []) as Row[];
    if (rows.length === 0) return RUTAS;
    return rows.map(mapRuta).filter((ruta) => ruta.slug.length > 0);
  } catch {
    return RUTAS;
  }
}

export async function getRutaBySlug(slug: string): Promise<RutaFormativa | undefined> {
  const rutas = await getRutas();
  return rutas.find((ruta) => ruta.slug === slug);
}

export async function getHilos(): Promise<HiloForo[]> {
  const supabase = getSupabaseServer();
  if (!supabase) return listarHilos();

  try {
    const { data: threads, error } = await supabase
      .from("fyc_forum_threads")
      .select("*")
      .eq("published", true)
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) return listarHilos();
    const rows = (threads ?? []) as Row[];
    if (rows.length === 0) return listarHilos();

    const ids = rows.map((row) => asString(row.id)).filter((id) => id.length > 0);
    const repliesByThread = new Map<string, RespuestaForo[]>();

    if (ids.length > 0) {
      const { data: replies } = await supabase
        .from("fyc_forum_replies")
        .select("*")
        .in("thread_id", ids)
        .order("created_at", { ascending: true });

      for (const reply of (replies ?? []) as Row[]) {
        const threadId = asString(reply.thread_id);
        const list = repliesByThread.get(threadId) ?? [];
        list.push(mapRespuesta(reply));
        repliesByThread.set(threadId, list);
      }
    }

    return rows.map((row) => mapHilo(row, repliesByThread.get(asString(row.id)) ?? []));
  } catch {
    return listarHilos();
  }
}

export async function getAlianzas(): Promise<Aliado[]> {
  const supabase = getSupabaseServer();
  if (!supabase) return ALIADOS;

  try {
    const { data, error } = await supabase
      .from("fyc_alliances")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (error) return ALIADOS;
    const rows = (data ?? []) as Row[];
    if (rows.length === 0) return ALIADOS;
    return rows.map(mapAliado).filter((aliado) => aliado.nombre.length > 0);
  } catch {
    return ALIADOS;
  }
}

/** Seed ∪ remote IDs accepted by the offer application endpoint. */
export async function getOfertaIds(): Promise<string[]> {
  const supabase = getSupabaseServer();
  const seed = OFERTAS.map((oferta) => oferta.id);
  const publishedIds = await listPublishedAssociateOfferIdsSafe();
  if (!supabase) return [...publishedIds, ...seed];

  try {
    const { data, error } = await supabase.from("fyc_offers").select("id").eq("active", true);
    if (error) return [...publishedIds, ...seed];
    const rows = (data ?? []) as Row[];
    const base =
      rows.length === 0
        ? seed
        : rows.map((row) => asString(row.id)).filter((id) => id.length > 0);
    return [...publishedIds, ...base];
  } catch {
    return [...publishedIds, ...seed];
  }
}

async function listPublishedAssociateOfferIdsSafe(): Promise<string[]> {
  try {
    return await listPublishedAssociateOfferIds();
  } catch {
    return [];
  }
}

/** Seed ∪ remote IDs accepted by the event registration endpoint. */
export async function getEventoIds(): Promise<string[]> {
  const supabase = getSupabaseServer();
  const seed = EVENTOS.map((evento) => evento.id);
  if (!supabase) return seed;

  try {
    const { data, error } = await supabase
      .from("fyc_events")
      .select("id")
      .eq("published", true);
    if (error) return seed;
    const rows = (data ?? []) as Row[];
    if (rows.length === 0) return seed;
    return rows.map((row) => asString(row.id)).filter((id) => id.length > 0);
  } catch {
    return seed;
  }
}
