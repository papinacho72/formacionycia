import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseServer } from "@/lib/supabase";
import {
  RGPD_VERSION,
  type Student,
  type StudentApplication,
  type StudentCourse,
  type StudentDashboard,
  type StudentDiploma,
  type StudentEventRegistration,
  type StudentStatus,
  toPublicStudent,
} from "@/lib/student-types";

/**
 * Student persistence. Uses Supabase with the service role key when available
 * and an in-memory store otherwise, so local development and the test suite
 * work without credentials. Campus writes always go through the server.
 */

type Row = Record<string, unknown>;
type StudentStoreError = "conflict" | "unavailable";

export type StudentStoreResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: StudentStoreError };

export interface StudentRecordInput {
  fullName: string;
  email: string;
  passwordHash: string;
  municipality: string;
  profile: string;
  level: string;
  areas: string[];
  bio: string;
  github: string;
  linkedin: string;
  rgpdAcceptedAt: string;
  rgpdVersion: string;
}

export interface ProfilePatch {
  municipality: string;
  profile: string;
  level: string;
  areas: string[];
  bio: string;
  github: string;
  linkedin: string;
}

interface MemoryRegistration {
  id: string;
  eventoId: string;
  name: string;
  email: string;
  municipality: string;
  studentId: string | null;
  status: string;
  createdAt: string;
}

interface MemoryApplication {
  id: string;
  ofertaId: string;
  name: string;
  email: string;
  availability: string;
  message: string;
  studentId: string | null;
  status: string;
  createdAt: string;
}

/** Candidate view for an associate who owns the offer. */
export interface OfferCandidate {
  id: string;
  offerId: string;
  name: string;
  email: string;
  availability: string;
  message: string;
  status: string;
  createdAt: string;
}

interface SyncLogEntry {
  id: string;
  studentId: string;
  event: string;
  delivered: boolean;
  createdAt: string;
}

interface MemoryDb {
  students: Student[];
  courses: StudentCourse[];
  registrations: MemoryRegistration[];
  applications: MemoryApplication[];
  diplomas: StudentDiploma[];
  syncLog: SyncLogEntry[];
}

const globalForStudents = globalThis as unknown as {
  __fycStudentDb?: MemoryDb;
};

function memory(): MemoryDb {
  globalForStudents.__fycStudentDb ??= {
    students: [],
    courses: [],
    registrations: [],
    applications: [],
    diplomas: [],
    syncLog: [],
  };
  return globalForStudents.__fycStudentDb;
}

export function resetStudentStoreForTests(): void {
  globalForStudents.__fycStudentDb = undefined;
}

/** Student writes need the service role; the anon key cannot bypass RLS. */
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

function strList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function nowIso(): string {
  return new Date().toISOString();
}

function mapStudent(row: Row): Student {
  return {
    id: str(row.id),
    fullName: str(row.full_name),
    email: str(row.email).toLowerCase(),
    passwordHash: str(row.password_hash),
    municipality: str(row.municipality),
    profile: str(row.profile, "Estudiante"),
    level: str(row.level, "Desde cero"),
    areas: strList(row.areas),
    bio: str(row.bio),
    github: str(row.github),
    linkedin: str(row.linkedin),
    rgpdAcceptedAt: str(row.rgpd_accepted_at),
    rgpdVersion: str(row.rgpd_version, RGPD_VERSION),
    status: str(row.status, "active") as StudentStatus,
    sessionVersion: num(row.session_version, 1),
    lastLoginAt: str(row.last_login_at) || null,
    createdAt: str(row.created_at, nowIso()),
    updatedAt: str(row.updated_at, nowIso()),
  };
}

function mapCourse(row: Row): StudentCourse {
  const status = str(row.status, "active");
  return {
    id: str(row.id),
    studentId: str(row.student_id),
    routeSlug: str(row.route_slug),
    groupName: str(row.group_name),
    progress: Math.min(100, Math.max(0, num(row.progress))),
    status: status === "completed" || status === "paused" ? status : "active",
    enrolledAt: str(row.enrolled_at, nowIso()),
    updatedAt: str(row.updated_at, nowIso()),
  };
}

function mapRegistration(row: Row): StudentEventRegistration {
  return {
    id: str(row.id),
    studentId: str(row.student_id),
    eventoId: str(row.event_id),
    status: str(row.status, "confirmed"),
    createdAt: str(row.created_at, nowIso()),
  };
}

function mapApplication(row: Row): StudentApplication {
  return {
    id: str(row.id),
    studentId: str(row.student_id),
    ofertaId: str(row.offer_id),
    status: str(row.status, "new"),
    createdAt: str(row.created_at, nowIso()),
  };
}

function mapDiploma(row: Row): StudentDiploma {
  return {
    id: str(row.id),
    code: str(row.code).toUpperCase(),
    studentId: str(row.student_id),
    title: str(row.title),
    routeSlug: str(row.route_slug),
    hours: num(row.hours),
    level: str(row.level),
    issuedBy: str(row.issued_by, "Webycia OS"),
    issuedAt: str(row.issued_at).slice(0, 10),
    createdAt: str(row.created_at, nowIso()),
  };
}

export async function createStudent(
  input: StudentRecordInput,
): Promise<StudentStoreResult<Student>> {
  const email = input.email.toLowerCase();
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const store = memory();
    if (store.students.some((student) => student.email === email)) {
      return { ok: false, error: "conflict" };
    }
    const student: Student = {
      id: randomUUID(),
      ...input,
      email,
      status: "active",
      sessionVersion: 1,
      lastLoginAt: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    store.students.push(student);
    return { ok: true, value: student };
  }

  const { data, error } = await supabase
    .from("fyc_students")
    .insert({
      full_name: input.fullName,
      email,
      password_hash: input.passwordHash,
      municipality: input.municipality,
      profile: input.profile,
      level: input.level,
      areas: input.areas,
      bio: input.bio,
      github: input.github,
      linkedin: input.linkedin,
      rgpd_accepted_at: input.rgpdAcceptedAt,
      rgpd_version: input.rgpdVersion,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") return { ok: false, error: "conflict" };
    console.error("[students] Supabase insert failed", error.code);
    return { ok: false, error: "unavailable" };
  }
  return { ok: true, value: mapStudent(data as Row) };
}

export async function findStudentByEmail(email: string): Promise<Student | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const supabase = db();

  if (!supabase) {
    return memory().students.find((student) => student.email === normalized) ?? null;
  }

  const { data, error } = await supabase
    .from("fyc_students")
    .select("*")
    .eq("email", normalized)
    .maybeSingle();

  if (error || !data) return null;
  return mapStudent(data as Row);
}

export async function findStudentById(id: string): Promise<Student | null> {
  if (!id) return null;
  const supabase = db();

  if (!supabase) {
    return memory().students.find((student) => student.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("fyc_students")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return mapStudent(data as Row);
}

export async function updateStudentProfile(
  studentId: string,
  patch: ProfilePatch,
): Promise<StudentStoreResult<Student>> {
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const student = memory().students.find((item) => item.id === studentId);
    if (!student) return { ok: false, error: "unavailable" };
    Object.assign(student, patch, { updatedAt: timestamp });
    return { ok: true, value: student };
  }

  const { data, error } = await supabase
    .from("fyc_students")
    .update({ ...patch, updated_at: timestamp })
    .eq("id", studentId)
    .select("*")
    .single();

  if (error || !data) {
    if (error) console.error("[students] Supabase update failed", error.code);
    return { ok: false, error: "unavailable" };
  }
  return { ok: true, value: mapStudent(data as Row) };
}

export async function setStudentStatus(
  studentId: string,
  status: StudentStatus,
): Promise<boolean> {
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const student = memory().students.find((item) => item.id === studentId);
    if (!student) return false;
    student.status = status;
    student.updatedAt = timestamp;
    return true;
  }

  const { error } = await supabase
    .from("fyc_students")
    .update({ status, updated_at: timestamp })
    .eq("id", studentId);
  if (error) {
    console.error("[students] Supabase status update failed", error.code);
    return false;
  }
  return true;
}

export async function touchStudentLogin(studentId: string): Promise<void> {
  const timestamp = nowIso();
  const supabase = db();

  if (!supabase) {
    const student = memory().students.find((item) => item.id === studentId);
    if (student) {
      student.lastLoginAt = timestamp;
      student.updatedAt = timestamp;
    }
    return;
  }

  const { error } = await supabase
    .from("fyc_students")
    .update({ last_login_at: timestamp, updated_at: timestamp })
    .eq("id", studentId);
  if (error) console.error("[students] Supabase login touch failed", error.code);
}

export interface EventRegistrationInput {
  eventoId: string;
  name: string;
  email: string;
  municipality: string;
  studentId?: string | null;
}

export async function recordEventRegistration(
  input: EventRegistrationInput,
): Promise<{ ok: boolean; duplicate: boolean }> {
  const email = input.email.toLowerCase();
  const supabase = db();

  if (!supabase) {
    const store = memory();
    const existing = store.registrations.find(
      (item) => item.eventoId === input.eventoId && item.email === email,
    );
    if (existing) {
      if (input.studentId && !existing.studentId) existing.studentId = input.studentId;
      return { ok: true, duplicate: true };
    }
    store.registrations.push({
      id: randomUUID(),
      eventoId: input.eventoId,
      name: input.name,
      email,
      municipality: input.municipality,
      studentId: input.studentId ?? null,
      status: "confirmed",
      createdAt: nowIso(),
    });
    return { ok: true, duplicate: false };
  }

  if (input.studentId) {
    const { data: existing, error: findError } = await supabase
      .from("fyc_registrations")
      .select("id, student_id")
      .eq("event_id", input.eventoId)
      .eq("email", email)
      .maybeSingle();

    if (findError) {
      console.error("[students] Supabase registration lookup failed", findError.code);
      return { ok: false, duplicate: false };
    }

    if (existing) {
      const row = existing as { id: string; student_id: string | null };
      if (!row.student_id) {
        const { error: linkError } = await supabase
          .from("fyc_registrations")
          .update({ student_id: input.studentId })
          .eq("id", row.id);
        if (linkError) {
          console.error("[students] Supabase registration link failed", linkError.code);
        }
      }
      return { ok: true, duplicate: true };
    }
  }

  const { error } = await supabase.from("fyc_registrations").upsert(
    {
      event_id: input.eventoId,
      name: input.name,
      email,
      municipality: input.municipality,
      ...(input.studentId ? { student_id: input.studentId } : {}),
      status: "confirmed",
    },
    { onConflict: "event_id,email", ignoreDuplicates: true },
  );

  if (error) {
    console.error("[students] Supabase registration failed", error.code);
    return { ok: false, duplicate: false };
  }
  return { ok: true, duplicate: false };
}

export interface ApplicationInput {
  ofertaId: string;
  name: string;
  email: string;
  phone?: string;
  availability: string;
  message: string;
  studentId?: string | null;
}

export async function recordApplication(
  input: ApplicationInput,
): Promise<{ ok: boolean; duplicate: boolean }> {
  const email = input.email.toLowerCase();
  const supabase = db();

  if (!supabase) {
    const store = memory();
    if (input.studentId) {
      const linked = store.applications.find(
        (item) =>
          item.studentId === input.studentId && item.ofertaId === input.ofertaId,
      );
      if (linked) return { ok: true, duplicate: true };

      const anonymous = store.applications.find(
        (item) =>
          !item.studentId && item.ofertaId === input.ofertaId && item.email === email,
      );
      if (anonymous) {
        anonymous.studentId = input.studentId;
        return { ok: true, duplicate: false };
      }
    }
    store.applications.push({
      id: randomUUID(),
      ofertaId: input.ofertaId,
      name: input.name,
      email,
      availability: input.availability,
      message: input.message,
      studentId: input.studentId ?? null,
      status: "new",
      createdAt: nowIso(),
    });
    return { ok: true, duplicate: false };
  }

  if (input.studentId) {
    const { data: existing } = await supabase
      .from("fyc_applications")
      .select("id")
      .eq("student_id", input.studentId)
      .eq("offer_id", input.ofertaId)
      .maybeSingle();
    if (existing) return { ok: true, duplicate: true };

    const { data: anonymous } = await supabase
      .from("fyc_applications")
      .select("id")
      .is("student_id", null)
      .eq("offer_id", input.ofertaId)
      .eq("email", email)
      .maybeSingle();

    if (anonymous) {
      const { error: linkError } = await supabase
        .from("fyc_applications")
        .update({ student_id: input.studentId })
        .eq("id", (anonymous as { id: string }).id);
      if (linkError) {
        console.error("[students] Supabase application link failed", linkError.code);
        return { ok: false, duplicate: false };
      }
      return { ok: true, duplicate: false };
    }
  }

  const { error } = await supabase.from("fyc_applications").insert({
    offer_id: input.ofertaId,
    name: input.name,
    email,
    phone: input.phone ?? null,
    availability: input.availability,
    message: input.message,
    ...(input.studentId ? { student_id: input.studentId } : {}),
    status: "new",
  });

  if (error) {
    console.error("[students] Supabase application failed", error.code);
    return { ok: false, duplicate: false };
  }
  return { ok: true, duplicate: false };
}

export async function getStudentDashboard(student: Student): Promise<StudentDashboard> {
  const supabase = db();

  if (!supabase) {
    const store = memory();
    return {
      student: toPublicStudent(student),
      courses: store.courses
        .filter((course) => course.studentId === student.id)
        .sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt)),
      events: store.registrations
        .filter((item) => item.studentId === student.id)
        .map((item) => ({
          id: item.id,
          studentId: student.id,
          eventoId: item.eventoId,
          status: item.status,
          createdAt: item.createdAt,
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      applications: store.applications
        .filter((item) => item.studentId === student.id)
        .map((item) => ({
          id: item.id,
          studentId: student.id,
          ofertaId: item.ofertaId,
          status: item.status,
          createdAt: item.createdAt,
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      diplomas: store.diplomas
        .filter((item) => item.studentId === student.id)
        .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt)),
    };
  }

  const [courses, events, applications, diplomas] = await Promise.all([
    supabase
      .from("fyc_student_courses")
      .select("*")
      .eq("student_id", student.id)
      .order("enrolled_at", { ascending: false }),
    supabase
      .from("fyc_registrations")
      .select("*")
      .eq("student_id", student.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("fyc_applications")
      .select("*")
      .eq("student_id", student.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("fyc_diplomas")
      .select("*")
      .eq("student_id", student.id)
      .order("issued_at", { ascending: false }),
  ]);

  return {
    student: toPublicStudent(student),
    courses: ((courses.data ?? []) as Row[]).map(mapCourse),
    events: ((events.data ?? []) as Row[]).map(mapRegistration),
    applications: ((applications.data ?? []) as Row[]).map(mapApplication),
    diplomas: ((diplomas.data ?? []) as Row[]).map(mapDiploma),
  };
}

export interface EnrollmentInput {
  studentId: string;
  routeSlug: string;
  groupName?: string;
  progress?: number;
  status?: "active" | "completed" | "paused";
}

export async function upsertEnrollment(input: EnrollmentInput): Promise<boolean> {
  const timestamp = nowIso();
  const groupName = input.groupName ?? "";
  const progress = Math.min(100, Math.max(0, Math.round(input.progress ?? 0)));
  const status = input.status ?? "active";
  const supabase = db();

  if (!supabase) {
    const store = memory();
    const existing = store.courses.find(
      (course) =>
        course.studentId === input.studentId &&
        course.routeSlug === input.routeSlug &&
        course.groupName === groupName,
    );
    if (existing) {
      existing.progress = progress;
      existing.status = status;
      existing.updatedAt = timestamp;
      return true;
    }
    store.courses.push({
      id: randomUUID(),
      studentId: input.studentId,
      routeSlug: input.routeSlug,
      groupName,
      progress,
      status,
      enrolledAt: timestamp,
      updatedAt: timestamp,
    });
    return true;
  }

  const { error } = await supabase.from("fyc_student_courses").upsert(
    {
      student_id: input.studentId,
      route_slug: input.routeSlug,
      group_name: groupName,
      progress,
      status,
      updated_at: timestamp,
    },
    { onConflict: "student_id,route_slug,group_name" },
  );

  if (error) {
    console.error("[students] Supabase enrollment failed", error.code);
    return false;
  }
  return true;
}

export interface DiplomaInput {
  code: string;
  studentId: string;
  title: string;
  routeSlug: string;
  hours: number;
  level: string;
  issuedBy?: string;
  issuedAt: string;
}

export async function grantDiploma(input: DiplomaInput): Promise<StudentDiploma | null> {
  const code = input.code.trim().toUpperCase();
  const supabase = db();

  if (!supabase) {
    const store = memory();
    const existing = store.diplomas.find((diploma) => diploma.code === code);
    if (existing) {
      Object.assign(existing, {
        studentId: input.studentId,
        title: input.title,
        routeSlug: input.routeSlug,
        hours: input.hours,
        level: input.level,
        issuedBy: input.issuedBy ?? existing.issuedBy,
        issuedAt: input.issuedAt,
      });
      return existing;
    }
    const diploma: StudentDiploma = {
      id: randomUUID(),
      code,
      studentId: input.studentId,
      title: input.title,
      routeSlug: input.routeSlug,
      hours: input.hours,
      level: input.level,
      issuedBy: input.issuedBy ?? "Webycia OS",
      issuedAt: input.issuedAt,
      createdAt: nowIso(),
    };
    store.diplomas.push(diploma);
    return diploma;
  }

  const { data, error } = await supabase
    .from("fyc_diplomas")
    .upsert(
      {
        code,
        student_id: input.studentId,
        title: input.title,
        route_slug: input.routeSlug,
        hours: input.hours,
        level: input.level,
        issued_by: input.issuedBy ?? "Webycia OS",
        issued_at: input.issuedAt,
      },
      { onConflict: "code" },
    )
    .select("*")
    .single();

  if (error || !data) {
    if (error) console.error("[students] Supabase diploma failed", error.code);
    return null;
  }
  return mapDiploma(data as Row);
}

export async function findStudentDiploma(
  studentId: string,
  code: string,
): Promise<StudentDiploma | null> {
  const normalized = code.trim().toUpperCase();
  const supabase = db();

  if (!supabase) {
    return (
      memory().diplomas.find(
        (diploma) => diploma.studentId === studentId && diploma.code === normalized,
      ) ?? null
    );
  }

  const { data, error } = await supabase
    .from("fyc_diplomas")
    .select("*")
    .eq("student_id", studentId)
    .eq("code", normalized)
    .maybeSingle();

  if (error || !data) return null;
  return mapDiploma(data as Row);
}

export async function recordStudentSyncLog(
  studentId: string,
  event: string,
  delivered: boolean,
  payload?: Record<string, unknown>,
): Promise<void> {
  const supabase = db();

  if (!supabase) {
    memory().syncLog.push({
      id: randomUUID(),
      studentId,
      event,
      delivered,
      createdAt: nowIso(),
    });
    return;
  }

  const { error } = await supabase.from("fyc_student_sync_log").insert({
    student_id: studentId,
    event,
    delivered,
    payload: payload ?? {},
  });
  if (error) console.error("[students] Supabase sync log failed", error.code);
}

export function listStudentSyncLogForTests(studentId: string): SyncLogEntry[] {
  return memory().syncLog.filter((entry) => entry.studentId === studentId);
}

/**
 * Candidates for the offers owned by an associate portal account.
 * Reads the same applications students create from `/ofertas`, so the associate
 * sees exactly what the candidate submitted.
 */
export async function listApplicationsByOfferIds(
  offerIds: readonly string[],
): Promise<OfferCandidate[]> {
  if (offerIds.length === 0) return [];
  const supabase = db();

  if (!supabase) {
    return memory()
      .applications.filter((item) => offerIds.includes(item.ofertaId))
      .map((item) => ({
        id: item.id,
        offerId: item.ofertaId,
        name: item.name,
        email: item.email,
        availability: item.availability,
        message: item.message,
        status: item.status,
        createdAt: item.createdAt,
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const { data, error } = await supabase
    .from("fyc_applications")
    .select("*")
    .in("offer_id", [...offerIds])
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[students] Supabase candidate lookup failed", error.code);
    return [];
  }

  return ((data ?? []) as Row[]).map((row) => ({
    id: str(row.id),
    offerId: str(row.offer_id),
    name: str(row.name),
    email: str(row.email).toLowerCase(),
    availability: str(row.availability),
    message: str(row.message),
    status: str(row.status, "new"),
    createdAt: str(row.created_at, nowIso()),
  }));
}
