import { apiError, apiJson, readJsonBody } from "@/lib/api";
import {
  AREAS_INTERES,
  RGPD_VERSION,
  type AreaInteres,
  type Student,
  toPublicStudent,
} from "@/lib/student-types";
import {
  createStudent,
  findStudentByEmail,
  findStudentById,
  grantDiploma,
  setStudentStatus,
  updateStudentProfile,
  upsertEnrollment,
} from "@/lib/student-store";
import { hashPassword } from "@/lib/student-auth";
import { isValidEmail } from "@/lib/validation";
import {
  actionOf,
  asRecord,
  isoDate,
  num,
  pick,
  requireSyncAuth,
  syncSupabase,
  syncUnavailable,
  text,
} from "@/lib/sync";

export const dynamic = "force-dynamic";

const DIPLOMA_CODE = /^FYC-\d{4}-[A-Z0-9]{4}$/;

function areasOf(data: Record<string, unknown>): AreaInteres[] {
  if (!Array.isArray(data.areas)) return [];
  const areas: AreaInteres[] = [];
  for (const raw of data.areas) {
    const value = text(raw, 60);
    if (
      AREAS_INTERES.includes(value as AreaInteres) &&
      !areas.includes(value as AreaInteres)
    ) {
      areas.push(value as AreaInteres);
    }
  }
  return areas;
}

async function resolveStudent(data: Record<string, unknown>): Promise<Student | null> {
  const id = text(pick(data, "studentId", "student_id"), 64);
  if (id) return findStudentById(id);
  const email = text(pick(data, "email", "email"), 254).toLowerCase();
  return findStudentByEmail(email);
}

/** Webycia OS provisioning: students, enrollments, diplomas and soft deletes. */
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
  const explicit = text(payload.resource, 30).toLowerCase();
  const resource =
    explicit ||
    (payload.diploma ? "diploma" : payload.enrollment ? "enrollment" : "student");

  if (resource === "student") {
    const data = asRecord(payload.student) ?? asRecord(payload.data) ?? payload;
    const email = text(pick(data, "email", "email"), 254).toLowerCase();
    if (!isValidEmail(email)) return apiError({ email: "Correo no válido." }, 422);

    const existing = await findStudentByEmail(email);

    if (action === "delete") {
      if (!existing) return apiError({ email: "El alumno no existe." }, 404);
      const ok = await setStudentStatus(existing.id, "deleted");
      if (!ok) return apiError({ _: "No se pudo desactivar al alumno." }, 502);
      return apiJson({ ok: true, resource, action, id: existing.id });
    }

    if (action !== "upsert") {
      return apiError({ action: "Acción no soportada. Usa upsert o delete." }, 422);
    }

    const patch = {
      municipality:
        text(pick(data, "municipality", "municipio"), 60) ||
        existing?.municipality ||
        "Remoto",
      profile: text(pick(data, "profile", "perfil"), 60) || existing?.profile || "Estudiante",
      level: text(pick(data, "level", "nivel"), 60) || existing?.level || "Desde cero",
      areas: areasOf(data).length > 0 ? areasOf(data) : existing?.areas ?? [],
      bio: text(data.bio, 600) || existing?.bio || "",
      github: text(data.github, 200) || existing?.github || "",
      linkedin: text(data.linkedin, 200) || existing?.linkedin || "",
    };

    if (existing) {
      const updated = await updateStudentProfile(existing.id, patch);
      if (!updated.ok) return apiError({ _: "No se pudo actualizar al alumno." }, 502);
      return apiJson({
        ok: true,
        resource,
        action,
        id: updated.value.id,
        student: toPublicStudent(updated.value),
      });
    }

    const fullName = text(pick(data, "fullName", "full_name") ?? data.nombre, 80);
    if (fullName.length < 3) return apiError({ fullName: "Falta el nombre completo." }, 422);

    const password = typeof data.password === "string" ? data.password : "";
    if (password.length < 8) {
      return apiError(
        { password: "Una cuenta nueva necesita una contraseña de al menos 8 caracteres." },
        422,
      );
    }

    const created = await createStudent({
      fullName,
      email,
      passwordHash: await hashPassword(password),
      ...patch,
      rgpdAcceptedAt: new Date().toISOString(),
      rgpdVersion: RGPD_VERSION,
    });
    if (!created.ok) {
      return apiError(
        created.error === "conflict"
          ? { email: "Ya existe una cuenta con este correo." }
          : { _: "No se pudo crear al alumno." },
        created.error === "conflict" ? 409 : 502,
      );
    }
    return apiJson(
      { ok: true, resource, action, id: created.value.id, student: toPublicStudent(created.value) },
      201,
    );
  }

  if (resource === "enrollment") {
    const data = asRecord(payload.enrollment) ?? asRecord(payload.data) ?? payload;
    const student = await resolveStudent(data);
    if (!student) return apiError({ _: "El alumno no existe." }, 404);

    const routeSlug = text(pick(data, "routeSlug", "route_slug"), 120);
    if (!routeSlug) return apiError({ routeSlug: "Falta la ruta formativa." }, 422);

    const ok = await upsertEnrollment({
      studentId: student.id,
      routeSlug,
      groupName: text(pick(data, "groupName", "group_name"), 120),
      progress: num(data.progress, 0),
      status: text(data.status, 20) as "active" | "completed" | "paused",
    });
    if (!ok) return apiError({ _: "No se pudo guardar la matrícula." }, 502);
    return apiJson({ ok: true, resource, action, id: student.id, routeSlug });
  }

  if (resource === "diploma") {
    const data = asRecord(payload.diploma) ?? asRecord(payload.data) ?? payload;
    const student = await resolveStudent(data);
    if (!student) return apiError({ _: "El alumno no existe." }, 404);

    const code = text(data.code, 20).toUpperCase();
    if (!DIPLOMA_CODE.test(code)) {
      return apiError({ code: "El código debe tener el formato FYC-2026-XXXX." }, 422);
    }

    const title = text(data.title, 200);
    if (!title) return apiError({ title: "Falta el título del diploma." }, 422);

    const diploma = await grantDiploma({
      code,
      studentId: student.id,
      title,
      routeSlug: text(pick(data, "routeSlug", "route_slug"), 120),
      hours: num(data.hours, 0),
      level: text(data.level, 60) || student.level,
      issuedBy: text(pick(data, "issuedBy", "issued_by"), 80) || "Webycia OS",
      issuedAt: isoDate(pick(data, "issuedAt", "issued_at")),
    });
    if (!diploma) return apiError({ _: "No se pudo emitir el diploma." }, 502);

    return apiJson({ ok: true, resource, action, id: diploma.id, code: diploma.code });
  }

  return apiError({ resource: "Recurso no soportado. Usa student, enrollment o diploma." }, 422);
}
