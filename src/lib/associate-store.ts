import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  Associate,
  AssociateCandidate,
  AssociateDashboard,
  AssociateOffer,
  AssociateTraining,
  AssociateTrainee,
  ConvenioStatus,
  FormacionEstado,
  OfertaEstado,
  AsociadoStatus,
  PublicAssociate,
} from "@/lib/associate-types";
import { associateDisplayName, RGPD_ASOCIADO_VERSION, toPublicAssociate } from "@/lib/associate-types";
import { getSupabaseServer } from "@/lib/supabase";
import { listApplicationsByOfferIds } from "@/lib/student-store";

/**
 * Associate persistence (empresas y centros).
 *
 * Supabase with the service role key when available; in-memory otherwise so
 * local development and the test suite work without credentials. Every write
 * goes through the server. This store never touches student rows except to
 * read the applications submitted to the associate's own offers.
 */

type Row = Record<string, unknown>;
type AssociateStoreError = "conflict" | "unavailable" | "not_found" | "invalid_state";

export type AssociateStoreResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: AssociateStoreError };

export interface AssociateRecordInput {
  razonSocial: string;
  nombreComercial: string;
  cif: string;
  tipoEntidad: string;
  municipio: string;
  personaContacto: string;
  email: string;
  telefono: string;
  passwordHash: string;
  modalidades: string[];
  sede: string;
  aulas: number;
  rgpdAcceptedAt: string;
  rgpdVersion: string;
}

export interface FichaPatch {
  razonSocial: string;
  nombreComercial: string;
  cif: string;
  tipoEntidad: string;
  municipio: string;
  personaContacto: string;
  telefono: string;
  modalidades: string[];
  sede: string;
  aulas: number;
}

export interface OfferRecordInput {
  titulo: string;
  municipio: string;
  modalidad: string;
  tipo: string;
  area: string;
  duracion: string;
  jornada: string;
  incorporacion: string;
  compensacion: string;
  descripcion: string;
  responsabilidades: string[];
  requisitos: string[];
  plazas: number;
}

export interface TraineeRecordInput {
  externalId?: string;
  studentName: string;
  studentEmail: string;
  programa: string;
  routeSlug: string;
  groupName: string;
  hours: number;
  progress: number;
  status: string;
  startDate: string;
  endDate: string;
  tutor: string;
}

export interface TrainingRecordInput {
  externalId?: string;
  title: string;
  groupName: string;
  hours: number;
  participants: number;
  bonified: boolean;
  status: string;
  startDate: string;
  endDate: string;
}

interface SyncLogEntry {
  id: string;
  associateId: string;
  event: string;
  delivered: boolean;
  createdAt: string;
}

interface MemoryDb {
  associates: Associate[];
  offers: AssociateOffer[];
  companyNames: Map<string, string>;
  trainees: AssociateTrainee[];
  trainings: AssociateTraining[];
  syncLog: SyncLogEntry[];
}

const globalForAssociates = globalThis as unknown as {
  __fycAssociateDb?: MemoryDb;
};

function memory(): MemoryDb {
  globalForAssociates.__fycAssociateDb ??= {
    associates: [],
    offers: [],
    companyNames: new Map(),
    trainees: [],
    trainings: [],
    syncLog: [],
  };
  return globalForAssociates.__fycAssociateDb;
}

export function resetAssociateStoreForTests(): void {
  globalForAssociates.__fycAssociateDb = undefined;
}

/** Associate writes need the service role; the anon key cannot bypass RLS. */
function db(): SupabaseClient | null {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return getSupabaseServer();
}

function str(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return fallback;
  return String(value);
}

function num(value: unknown, fallback = 0): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function bool(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

function strList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function nowIso(): string {
  return new Date().toISOString();
}

function mapAssociate(row: Row): Associate {
  return {
    id: str(row.id),
    razonSocial: str(row.razon_social),
    nombreComercial: str(row.nombre_comercial),
    cif: str(row.cif),
    tipoEntidad: str(row.tipo_entidad),
    municipio: str(row.municipality),
    personaContacto: str(row.contact_name),
    email: str(row.email).toLowerCase(),
    telefono: str(row.phone),
    passwordHash: str(row.password_hash),
    modalidades: strList(row.modalidades),
    sede: str(row.sede),
    aulas: num(row.aulas),
    convenioStatus: str(row.convenio_status, "pending") as ConvenioStatus,
    status: str(row.status, "active") as AsociadoStatus,
    sessionVersion: num(row.session_version, 1),
    lastLoginAt: str(row.last_login_at) || null,
    rgpdAcceptedAt: str(row.rgpd_accepted_at),
    rgpdVersion: str(row.rgpd_version, RGPD_ASOCIADO_VERSION),
    createdAt: str(row.created_at, nowIso()),
    updatedAt: str(row.updated_at, nowIso()),
  };
}

function mapOffer(row: Row): AssociateOffer {
  const estado = str(row.status, "draft");
  return {
    id: str(row.id),
    associateId: str(row.associate_id),
    titulo: str(row.title),
    municipio: str(row.municipality),
    modalidad: str(row.mode),
    tipo: str(row.type),
    area: str(row.area),
    duracion: str(row.duration),
    jornada: str(row.schedule),
    incorporacion: str(row.start_date),
    compensacion: str(row.compensation),
    descripcion: str(row.description),
    responsabilidades: strList(row.responsibilities),
    requisitos: strList(row.requirements),
    plazas: num(row.seats, 1),
    estado:
      estado === "review" || estado === "published" || estado === "closed"
        ? (estado as OfertaEstado)
        : "draft",
    createdAt: str(row.created_at, nowIso()),
    updatedAt: str(row.updated_at, nowIso()),
  };
}

function mapTrainee(row: Row): AssociateTrainee {
  const status = str(row.status, "active");
  return {
    id: str(row.id),
    associateId: str(row.associate_id),
    studentName: str(row.student_name),
    studentEmail: str(row.student_email).toLowerCase(),
    programa: str(row.program),
    routeSlug: str(row.route_slug),
    groupName: str(row.group_name),
    hours: num(row.hours),
    progress: Math.min(100, Math.max(0, num(row.progress))),
    status:
      status === "completed" || status === "paused" ? status : "active",
    startDate: str(row.start_date).slice(0, 10),
    endDate: str(row.end_date).slice(0, 10),
    tutor: str(row.tutor),
    createdAt: str(row.created_at, nowIso()),
    updatedAt: str(row.updated_at, nowIso()),
  };
}

function mapTraining(row: Row): AssociateTraining {
  const status = str(row.status, "planned");
  return {
    id: str(row.id),
    associateId: str(row.associate_id),
    title: str(row.title),
    groupName: str(row.group_name),
    hours: num(row.hours),
    participants: num(row.participants),
    bonified: bool(row.bonified),
    status:
      status === "in_progress" || status === "completed"
        ? (status as FormacionEstado)
        : "planned",
    startDate: str(row.start_date).slice(0, 10),
    endDate: str(row.end_date).slice(0, 10),
    createdAt: str(row.created_at, nowIso()),
    updatedAt: str(row.updated_at, nowIso()),
  };
}

export async function createAssociate(
  input: AssociateRecordInput,
): Promise<AssociateStoreResult<Associate>> {
  const email = input.email.toLowerCase();
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const store = memory();
    if (store.associates.some((associate) => associate.email === email)) {
      return { ok: false, error: "conflict" };
    }
    const associate: Associate = {
      id: randomUUID(),
      ...input,
      email,
      convenioStatus: "pending",
      status: "active",
      sessionVersion: 1,
      lastLoginAt: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    store.associates.push(associate);
    store.companyNames.set(associate.id, associateDisplayName(associate));
    return { ok: true, value: associate };
  }

  const { data, error } = await supabase
    .from("fyc_associates")
    .insert({
      razon_social: input.razonSocial,
      nombre_comercial: input.nombreComercial,
      cif: input.cif,
      tipo_entidad: input.tipoEntidad,
      municipality: input.municipio,
      contact_name: input.personaContacto,
      email,
      phone: input.telefono,
      password_hash: input.passwordHash,
      modalidades: input.modalidades,
      sede: input.sede,
      aulas: input.aulas,
      convenio_status: "pending",
      rgpd_accepted_at: input.rgpdAcceptedAt,
      rgpd_version: input.rgpdVersion,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") return { ok: false, error: "conflict" };
    console.error("[associates] Supabase insert failed", error.code);
    return { ok: false, error: "unavailable" };
  }
  return { ok: true, value: mapAssociate(data as Row) };
}

export async function findAssociateByEmail(email: string): Promise<Associate | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const supabase = db();

  if (!supabase) {
    return memory().associates.find((associate) => associate.email === normalized) ?? null;
  }

  const { data, error } = await supabase
    .from("fyc_associates")
    .select("*")
    .eq("email", normalized)
    .maybeSingle();
  if (error || !data) return null;
  return mapAssociate(data as Row);
}

export async function findAssociateById(id: string): Promise<Associate | null> {
  if (!id) return null;
  const supabase = db();

  if (!supabase) {
    return memory().associates.find((associate) => associate.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("fyc_associates")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return mapAssociate(data as Row);
}

export async function updateAssociateFicha(
  associateId: string,
  patch: FichaPatch,
): Promise<AssociateStoreResult<Associate>> {
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const associate = memory().associates.find((item) => item.id === associateId);
    if (!associate) return { ok: false, error: "not_found" };
    Object.assign(associate, patch, { updatedAt: timestamp });
    memory().companyNames.set(associateId, associateDisplayName(associate));
    return { ok: true, value: associate };
  }

  const { data, error } = await supabase
    .from("fyc_associates")
    .update({
      razon_social: patch.razonSocial,
      nombre_comercial: patch.nombreComercial,
      cif: patch.cif,
      tipo_entidad: patch.tipoEntidad,
      municipality: patch.municipio,
      contact_name: patch.personaContacto,
      phone: patch.telefono,
      modalidades: patch.modalidades,
      sede: patch.sede,
      aulas: patch.aulas,
      updated_at: timestamp,
    })
    .eq("id", associateId)
    .select("*")
    .single();

  if (error || !data) {
    if (error) console.error("[associates] Supabase ficha update failed", error.code);
    return { ok: false, error: "unavailable" };
  }
  return { ok: true, value: mapAssociate(data as Row) };
}

export async function setAssociateConvenioStatus(
  associateId: string,
  convenioStatus: ConvenioStatus,
): Promise<boolean> {
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const associate = memory().associates.find((item) => item.id === associateId);
    if (!associate) return false;
    associate.convenioStatus = convenioStatus;
    associate.updatedAt = timestamp;
    return true;
  }

  const { error } = await supabase
    .from("fyc_associates")
    .update({ convenio_status: convenioStatus, updated_at: timestamp })
    .eq("id", associateId);
  if (error) {
    console.error("[associates] Supabase convenio update failed", error.code);
    return false;
  }
  return true;
}

export async function setAssociateStatus(
  associateId: string,
  status: AsociadoStatus,
): Promise<boolean> {
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const associate = memory().associates.find((item) => item.id === associateId);
    if (!associate) return false;
    associate.status = status;
    associate.updatedAt = timestamp;
    return true;
  }

  const { error } = await supabase
    .from("fyc_associates")
    .update({ status, updated_at: timestamp })
    .eq("id", associateId);
  if (error) {
    console.error("[associates] Supabase status update failed", error.code);
    return false;
  }
  return true;
}

export async function touchAssociateLogin(associateId: string): Promise<void> {
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const associate = memory().associates.find((item) => item.id === associateId);
    if (associate) {
      associate.lastLoginAt = timestamp;
      associate.updatedAt = timestamp;
    }
    return;
  }

  const { error } = await supabase
    .from("fyc_associates")
    .update({ last_login_at: timestamp, updated_at: timestamp })
    .eq("id", associateId);
  if (error) console.error("[associates] Supabase login touch failed", error.code);
}

function offerColumns(input: OfferRecordInput) {
  return {
    title: input.titulo,
    municipality: input.municipio,
    mode: input.modalidad,
    type: input.tipo,
    area: input.area,
    duration: input.duracion,
    schedule: input.jornada,
    start_date: input.incorporacion,
    compensation: input.compensacion,
    description: input.descripcion,
    responsibilities: input.responsabilidades,
    requirements: input.requisitos,
    seats: input.plazas,
  };
}

export async function createAssociateOffer(
  associate: Associate,
  input: OfferRecordInput,
): Promise<AssociateStoreResult<AssociateOffer>> {
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const offer: AssociateOffer = {
      id: `aso-${randomUUID()}`,
      associateId: associate.id,
      ...input,
      estado: "draft",
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    memory().offers.push(offer);
    return { ok: true, value: offer };
  }

  const { data, error } = await supabase
    .from("fyc_associate_offers")
    .insert({
      associate_id: associate.id,
      company_name: associateDisplayName(associate),
      company_type: associate.tipoEntidad,
      ...offerColumns(input),
      status: "draft",
    })
    .select("*")
    .single();

  if (error || !data) {
    if (error) console.error("[associates] Supabase offer insert failed", error.code);
    return { ok: false, error: "unavailable" };
  }
  return { ok: true, value: mapOffer(data as Row) };
}

export async function updateAssociateOffer(
  associateId: string,
  offerId: string,
  input: OfferRecordInput,
): Promise<AssociateStoreResult<AssociateOffer>> {
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const offer = memory().offers.find(
      (item) => item.id === offerId && item.associateId === associateId,
    );
    if (!offer) return { ok: false, error: "not_found" };
    if (offer.estado === "published" || offer.estado === "closed") {
      return { ok: false, error: "invalid_state" };
    }
    Object.assign(offer, input, { updatedAt: timestamp });
    return { ok: true, value: offer };
  }

  const { data, error } = await supabase
    .from("fyc_associate_offers")
    .update({ ...offerColumns(input), updated_at: timestamp })
    .eq("id", offerId)
    .eq("associate_id", associateId)
    .in("status", ["draft", "review"])
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("[associates] Supabase offer update failed", error.code);
    return { ok: false, error: "unavailable" };
  }
  if (!data) return { ok: false, error: "not_found" };
  return { ok: true, value: mapOffer(data as Row) };
}

const ALLOWED_TRANSITIONS: Record<OfertaEstado, OfertaEstado[]> = {
  draft: ["review", "closed"],
  review: ["published", "draft", "closed"],
  published: ["closed"],
  closed: [],
};

export async function setAssociateOfferEstado(
  associate: Associate,
  offerId: string,
  estado: OfertaEstado,
): Promise<AssociateStoreResult<AssociateOffer>> {
  const timestamp = nowIso();
  const supabase = db();

  const current = await findAssociateOffer(associate.id, offerId);
  if (!current) return { ok: false, error: "not_found" };
  if (!ALLOWED_TRANSITIONS[current.estado].includes(estado)) {
    return { ok: false, error: "invalid_state" };
  }
  if (estado === "published" && associate.convenioStatus !== "active") {
    return { ok: false, error: "invalid_state" };
  }

  if (!supabase) {
    const offer = memory().offers.find(
      (item) => item.id === offerId && item.associateId === associate.id,
    );
    if (!offer) return { ok: false, error: "not_found" };
    offer.estado = estado;
    offer.updatedAt = timestamp;
    return { ok: true, value: offer };
  }

  const { data, error } = await supabase
    .from("fyc_associate_offers")
    .update({ status: estado, updated_at: timestamp })
    .eq("id", offerId)
    .eq("associate_id", associate.id)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("[associates] Supabase offer state failed", error.code);
    return { ok: false, error: "unavailable" };
  }
  if (!data) return { ok: false, error: "not_found" };
  return { ok: true, value: mapOffer(data as Row) };
}

/** Server-to-server only: Webycia OS approves or rejects a submitted offer. */
export async function forceAssociateOfferEstado(
  associateId: string,
  offerId: string,
  estado: OfertaEstado,
): Promise<AssociateStoreResult<AssociateOffer>> {
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const offer = memory().offers.find(
      (item) => item.id === offerId && item.associateId === associateId,
    );
    if (!offer) return { ok: false, error: "not_found" };
    offer.estado = estado;
    offer.updatedAt = timestamp;
    return { ok: true, value: offer };
  }

  const { data, error } = await supabase
    .from("fyc_associate_offers")
    .update({ status: estado, updated_at: timestamp })
    .eq("id", offerId)
    .eq("associate_id", associateId)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("[associates] Supabase offer force state failed", error.code);
    return { ok: false, error: "unavailable" };
  }
  if (!data) return { ok: false, error: "not_found" };
  return { ok: true, value: mapOffer(data as Row) };
}

export async function findAssociateOffer(
  associateId: string,
  offerId: string,
): Promise<AssociateOffer | null> {  const supabase = db();

  if (!supabase) {
    return (
      memory().offers.find(
        (item) => item.id === offerId && item.associateId === associateId,
      ) ?? null
    );
  }

  const { data, error } = await supabase
    .from("fyc_associate_offers")
    .select("*")
    .eq("id", offerId)
    .eq("associate_id", associateId)
    .maybeSingle();
  if (error || !data) return null;
  return mapOffer(data as Row);
}

export async function listAssociateOffers(associateId: string): Promise<AssociateOffer[]> {
  const supabase = db();

  if (!supabase) {
    return memory()
      .offers.filter((offer) => offer.associateId === associateId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  const { data, error } = await supabase
    .from("fyc_associate_offers")
    .select("*")
    .eq("associate_id", associateId)
    .order("updated_at", { ascending: false });
  if (error) {
    console.error("[associates] Supabase offer list failed", error.code);
    return [];
  }
  return ((data ?? []) as Row[]).map(mapOffer);
}

export interface PublishedAssociateOffer {
  offer: AssociateOffer;
  companyName: string;
  companyType: string;
}

export async function listPublishedAssociateOffers(): Promise<PublishedAssociateOffer[]> {
  const supabase = db();

  if (!supabase) {
    const store = memory();
    return store.offers
      .filter((offer) => offer.estado === "published")
      .map((offer) => {
        const associate = store.associates.find((item) => item.id === offer.associateId);
        return {
          offer,
          companyName: store.companyNames.get(offer.associateId) ?? "Entidad asociada",
          companyType: associate?.tipoEntidad ?? "Entidad asociada",
        };
      });
  }

  const { data, error } = await supabase
    .from("fyc_associate_offers")
    .select("*")
    .eq("status", "published")
    .order("updated_at", { ascending: false });
  if (error) {
    console.error("[associates] Supabase published offers failed", error.code);
    return [];
  }
  return ((data ?? []) as Row[]).map((row) => ({
    offer: mapOffer(row),
    companyName: str(row.company_name, "Entidad asociada"),
    companyType: str(row.company_type, "Entidad asociada"),
  }));
}

export async function listPublishedAssociateOfferIds(): Promise<string[]> {
  const published = await listPublishedAssociateOffers();
  return published.map((item) => item.offer.id);
}

export async function upsertTrainee(
  associateId: string,
  input: TraineeRecordInput,
): Promise<AssociateStoreResult<AssociateTrainee>> {
  const timestamp = nowIso();
  const status = input.status === "completed" || input.status === "paused" ? input.status : "active";
  const progress = Math.min(100, Math.max(0, Math.round(input.progress)));
  const externalId = input.externalId?.trim() ?? "";
  const supabase = db();

  if (!supabase) {
    const store = memory();
    const existing = store.trainees.find(
      (item) =>
        item.associateId === associateId &&
        (externalId ? item.id === externalId : false),
    );
    if (existing) {
      Object.assign(existing, { ...input, status, progress, updatedAt: timestamp });
      return { ok: true, value: existing };
    }
    const trainee: AssociateTrainee = {
      id: externalId || `tra-${randomUUID()}`,
      associateId,
      studentName: input.studentName,
      studentEmail: input.studentEmail.toLowerCase(),
      programa: input.programa,
      routeSlug: input.routeSlug,
      groupName: input.groupName,
      hours: input.hours,
      progress,
      status,
      startDate: input.startDate,
      endDate: input.endDate,
      tutor: input.tutor,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    store.trainees.push(trainee);
    return { ok: true, value: trainee };
  }

  const payload = {
    associate_id: associateId,
    student_name: input.studentName,
    student_email: input.studentEmail.toLowerCase(),
    program: input.programa,
    route_slug: input.routeSlug,
    group_name: input.groupName,
    hours: input.hours,
    progress,
    status,
    start_date: input.startDate || null,
    end_date: input.endDate || null,
    tutor: input.tutor,
    updated_at: timestamp,
    ...(externalId ? { id: externalId } : {}),
  };

  const { data, error } = await supabase
    .from("fyc_associate_trainees")
    .upsert(payload, { onConflict: "id" })
    .select("*")
    .single();

  if (error || !data) {
    if (error) console.error("[associates] Supabase trainee failed", error.code);
    return { ok: false, error: "unavailable" };
  }
  return { ok: true, value: mapTrainee(data as Row) };
}

export async function upsertTraining(
  associateId: string,
  input: TrainingRecordInput,
): Promise<AssociateStoreResult<AssociateTraining>> {
  const timestamp = nowIso();
  const estado =
    input.status === "in_progress" || input.status === "completed"
      ? (input.status as FormacionEstado)
      : "planned";
  const externalId = input.externalId?.trim() ?? "";
  const supabase = db();

  if (!supabase) {
    const store = memory();
    const existing = store.trainings.find(
      (item) => item.associateId === associateId && externalId !== "" && item.id === externalId,
    );
    if (existing) {
      Object.assign(existing, { ...input, status: estado, updatedAt: timestamp });
      return { ok: true, value: existing };
    }
    const training: AssociateTraining = {
      id: externalId || `for-${randomUUID()}`,
      associateId,
      title: input.title,
      groupName: input.groupName,
      hours: input.hours,
      participants: input.participants,
      bonified: input.bonified,
      status: estado,
      startDate: input.startDate,
      endDate: input.endDate,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    store.trainings.push(training);
    return { ok: true, value: training };
  }

  const payload = {
    associate_id: associateId,
    title: input.title,
    group_name: input.groupName,
    hours: input.hours,
    participants: input.participants,
    bonified: input.bonified,
    status: estado,
    start_date: input.startDate || null,
    end_date: input.endDate || null,
    updated_at: timestamp,
    ...(externalId ? { id: externalId } : {}),
  };

  const { data, error } = await supabase
    .from("fyc_associate_trainings")
    .upsert(payload, { onConflict: "id" })
    .select("*")
    .single();

  if (error || !data) {
    if (error) console.error("[associates] Supabase training failed", error.code);
    return { ok: false, error: "unavailable" };
  }
  return { ok: true, value: mapTraining(data as Row) };
}

export async function getAssociateDashboard(
  associate: Associate,
): Promise<AssociateDashboard> {
  const supabase = db();

  if (!supabase) {
    const store = memory();
    const offers = store.offers
      .filter((offer) => offer.associateId === associate.id)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const candidates = await listApplicationsByOfferIds(offers.map((offer) => offer.id));
    return {
      associate: toPublicAssociate(associate),
      offers,
      trainees: store.trainees
        .filter((item) => item.associateId === associate.id)
        .sort((a, b) => b.startDate.localeCompare(a.startDate)),
      trainings: store.trainings
        .filter((item) => item.associateId === associate.id)
        .sort((a, b) => b.startDate.localeCompare(a.startDate)),
      candidates,
    };
  }

  const [offers, trainees, trainings] = await Promise.all([
    supabase
      .from("fyc_associate_offers")
      .select("*")
      .eq("associate_id", associate.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("fyc_associate_trainees")
      .select("*")
      .eq("associate_id", associate.id)
      .order("start_date", { ascending: false }),
    supabase
      .from("fyc_associate_trainings")
      .select("*")
      .eq("associate_id", associate.id)
      .order("start_date", { ascending: false }),
  ]);

  const offerRows = ((offers.data ?? []) as Row[]).map(mapOffer);
  const candidates = await listApplicationsByOfferIds(offerRows.map((offer) => offer.id));

  return {
    associate: toPublicAssociate(associate),
    offers: offerRows,
    trainees: ((trainees.data ?? []) as Row[]).map(mapTrainee),
    trainings: ((trainings.data ?? []) as Row[]).map(mapTraining),
    candidates,
  };
}

export function groupCandidates(
  candidates: readonly AssociateCandidate[],
): Map<string, AssociateCandidate[]> {
  const grouped = new Map<string, AssociateCandidate[]>();
  for (const candidate of candidates) {
    const list = grouped.get(candidate.offerId) ?? [];
    list.push(candidate);
    grouped.set(candidate.offerId, list);
  }
  return grouped;
}

export function publicAssociateOf(associate: Associate): PublicAssociate {
  return toPublicAssociate(associate);
}

export async function recordAssociateSyncLog(
  associateId: string,
  event: string,
  delivered: boolean,
  payload?: Record<string, unknown>,
): Promise<void> {
  const supabase = db();

  if (!supabase) {
    memory().syncLog.push({
      id: randomUUID(),
      associateId,
      event,
      delivered,
      createdAt: nowIso(),
    });
    return;
  }

  const { error } = await supabase.from("fyc_associate_sync_log").insert({
    associate_id: associateId,
    event,
    delivered,
    payload: payload ?? {},
  });
  if (error) console.error("[associates] Supabase sync log failed", error.code);
}

export function listAssociateSyncLogForTests(associateId: string): SyncLogEntry[] {
  return memory().syncLog.filter((entry) => entry.associateId === associateId);
}
