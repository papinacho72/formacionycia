import {
  createAssociate,
  findAssociateByEmail,
  findAssociateById,
  forceAssociateOfferEstado,
  setAssociateConvenioStatus,
  setAssociateStatus,
  updateAssociateFicha,
  upsertTrainee,
  upsertTraining,
} from "@/lib/associate-store";
import {
  CONVENIO_ESTADOS,
  OFERTA_ESTADOS,
  RGPD_ASOCIADO_VERSION,
  type AsociadoStatus,
  type ConvenioStatus,
  type OfertaEstado,
  toPublicAssociate,
} from "@/lib/associate-types";
import { apiError, apiJson, readJsonBody } from "@/lib/api";
import { hashPassword } from "@/lib/password";
import {
  actionOf,
  asRecord,
  flag,
  isoDate,
  num,
  pick,
  requireSyncAuth,
  syncSupabase,
  syncUnavailable,
  text,
} from "@/lib/sync";
import { isValidEmail } from "@/lib/validation";

export const dynamic = "force-dynamic";

async function resolveAssociate(data: Record<string, unknown>) {
  const id = text(pick(data, "associateId", "associate_id"), 64);
  if (id) return findAssociateById(id);
  const email = text(data.email, 254).toLowerCase();
  return findAssociateByEmail(email);
}

/**
 * Webycia OS provisioning for the associate portal.
 *
 * Validates alta in `Empresas & Convenios FUNDAE` (`convenioStatus`), approves
 * submitted offers and provisions trainees and bonified trainings.
 */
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
  const resource = text(payload.resource, 30).toLowerCase() || "associate";

  if (resource === "associate") {
    const data = asRecord(payload.associate) ?? asRecord(payload.data) ?? payload;
    const email = text(data.email, 254).toLowerCase();
    if (!isValidEmail(email)) return apiError({ email: "Correo no válido." }, 422);

    const existing = await findAssociateByEmail(email);

    if (action === "delete") {
      if (!existing) return apiError({ email: "La entidad no existe." }, 404);
      const ok = await setAssociateStatus(existing.id, "deleted");
      if (!ok) return apiError({ _: "No se pudo desactivar la entidad." }, 502);
      return apiJson({ ok: true, resource, action, id: existing.id });
    }

    if (action !== "upsert") {
      return apiError({ action: "Acción no soportada. Usa upsert o delete." }, 422);
    }

    const convenioRaw = text(pick(data, "convenioStatus", "convenio_status"), 20);
    const convenio = CONVENIO_ESTADOS.includes(convenioRaw as ConvenioStatus)
      ? (convenioRaw as ConvenioStatus)
      : null;

    if (existing) {
      const updated = await updateAssociateFicha(existing.id, {
        razonSocial: text(pick(data, "razonSocial", "razon_social"), 120) || existing.razonSocial,
        nombreComercial:
          text(pick(data, "nombreComercial", "nombre_comercial"), 120) || existing.nombreComercial,
        cif: text(data.cif, 20).toUpperCase() || existing.cif,
        tipoEntidad:
          text(pick(data, "tipoEntidad", "tipo_entidad"), 60) || existing.tipoEntidad,
        municipio: text(pick(data, "municipio", "municipality"), 60) || existing.municipio,
        personaContacto:
          text(pick(data, "personaContacto", "contact_name"), 80) || existing.personaContacto,
        telefono: text(pick(data, "telefono", "phone"), 30) || existing.telefono,
        modalidades:
          Array.isArray(data.modalidades) && data.modalidades.length > 0
            ? (data.modalidades as unknown[])
                .map((item) => text(item, 60))
                .filter((item) => item.length > 0)
            : existing.modalidades,
        sede: text(data.sede, 200) || existing.sede,
        aulas: data.aulas === undefined ? existing.aulas : num(data.aulas, existing.aulas),
      });
      if (!updated.ok) return apiError({ _: "No se pudo actualizar la entidad." }, 502);
      if (convenio) await setAssociateConvenioStatus(existing.id, convenio);
      return apiJson({
        ok: true,
        resource,
        action,
        id: existing.id,
        associate: toPublicAssociate(updated.value),
      });
    }

    const razonSocial = text(pick(data, "razonSocial", "razon_social"), 120);
    if (razonSocial.length < 2) return apiError({ razonSocial: "Falta la razón social." }, 422);
    const cif = text(data.cif, 20).toUpperCase();
    if (!cif) return apiError({ cif: "Falta el CIF/NIF." }, 422);
    const personaContacto = text(pick(data, "personaContacto", "contact_name"), 80);
    if (personaContacto.length < 3) {
      return apiError({ personaContacto: "Falta la persona de contacto." }, 422);
    }

    const password = typeof data.password === "string" ? data.password : "";
    if (password.length < 8) {
      return apiError(
        { password: "Una entidad nueva necesita una contraseña de al menos 8 caracteres." },
        422,
      );
    }

    const created = await createAssociate({
      razonSocial,
      nombreComercial: text(pick(data, "nombreComercial", "nombre_comercial"), 120) || razonSocial,
      cif,
      tipoEntidad: text(pick(data, "tipoEntidad", "tipo_entidad"), 60) || "Empresa acogedora / empleadora",
      municipio: text(pick(data, "municipio", "municipality"), 60) || "Valdemorillo",
      personaContacto,
      email,
      telefono: text(pick(data, "telefono", "phone"), 30),
      passwordHash: await hashPassword(password),
      modalidades: Array.isArray(data.modalidades)
        ? (data.modalidades as unknown[]).map((item) => text(item, 60)).filter(Boolean)
        : [],
      sede: text(data.sede, 200),
      aulas: num(data.aulas, 0),
      rgpdAcceptedAt: new Date().toISOString(),
      rgpdVersion: RGPD_ASOCIADO_VERSION,
    });

    if (!created.ok) {
      return apiError(
        created.error === "conflict"
          ? { email: "Ya existe una entidad con este correo." }
          : { _: "No se pudo crear la entidad." },
        created.error === "conflict" ? 409 : 502,
      );
    }

    if (convenio) await setAssociateConvenioStatus(created.value.id, convenio);
    const statusRaw = text(data.status, 20);
    if (statusRaw === "suspended" || statusRaw === "deleted") {
      await setAssociateStatus(created.value.id, statusRaw as AsociadoStatus);
    }

    return apiJson(
      {
        ok: true,
        resource,
        action,
        id: created.value.id,
        associate: toPublicAssociate(created.value),
      },
      201,
    );
  }

  if (resource === "offer") {
    const data = asRecord(payload.offer) ?? asRecord(payload.data) ?? payload;
    const associate = await resolveAssociate(data);
    if (!associate) return apiError({ _: "La entidad no existe." }, 404);

    const offerId = text(pick(data, "offerId", "offer_id") ?? data.id, 120);
    if (!offerId) return apiError({ offerId: "Falta la oferta." }, 422);

    const estadoRaw = action === "delete" ? "closed" : text(data.status, 20) || "published";
    if (!OFERTA_ESTADOS.includes(estadoRaw as OfertaEstado)) {
      return apiError({ status: "Estado de oferta no válido." }, 422);
    }

    const result = await forceAssociateOfferEstado(
      associate.id,
      offerId,
      estadoRaw as OfertaEstado,
    );
    if (!result.ok) {
      return apiError(
        result.error === "not_found"
          ? { offerId: "La oferta no existe para esta entidad." }
          : { _: "No se pudo actualizar la oferta." },
        result.error === "not_found" ? 404 : 502,
      );
    }
    return apiJson({ ok: true, resource, action, id: result.value.id, status: result.value.estado });
  }

  if (resource === "trainee") {
    const data = asRecord(payload.trainee) ?? asRecord(payload.data) ?? payload;
    const associate = await resolveAssociate(data);
    if (!associate) return apiError({ _: "La entidad no existe." }, 404);

    const studentName = text(pick(data, "studentName", "student_name"), 80);
    if (studentName.length < 3) return apiError({ studentName: "Falta el nombre del alumno." }, 422);

    const result = await upsertTrainee(associate.id, {
      externalId: text(data.id, 64),
      studentName,
      studentEmail: text(pick(data, "studentEmail", "student_email"), 254).toLowerCase(),
      programa: text(data.programa, 60) || "Convenio de prácticas",
      routeSlug: text(pick(data, "routeSlug", "route_slug"), 120),
      groupName: text(pick(data, "groupName", "group_name"), 120),
      hours: num(data.hours, 0),
      progress: num(data.progress, 0),
      status: text(data.status, 20) || "active",
      startDate: isoDate(pick(data, "startDate", "start_date")),
      endDate: data.endDate ? isoDate(pick(data, "endDate", "end_date")) : "",
      tutor: text(data.tutor, 80),
    });
    if (!result.ok) return apiError({ _: "No se pudo guardar el alumno." }, 502);
    return apiJson({ ok: true, resource, action, id: result.value.id });
  }

  if (resource === "training") {
    const data = asRecord(payload.training) ?? asRecord(payload.data) ?? payload;
    const associate = await resolveAssociate(data);
    if (!associate) return apiError({ _: "La entidad no existe." }, 404);

    const title = text(data.title, 200);
    if (!title) return apiError({ title: "Falta el título de la formación." }, 422);

    const result = await upsertTraining(associate.id, {
      externalId: text(data.id, 64),
      title,
      groupName: text(pick(data, "groupName", "group_name"), 120),
      hours: num(data.hours, 0),
      participants: num(data.participants, 0),
      bonified: flag(data.bonified, false),
      status: text(data.status, 20) || "planned",
      startDate: isoDate(pick(data, "startDate", "start_date")),
      endDate: data.endDate ? isoDate(pick(data, "endDate", "end_date")) : "",
    });
    if (!result.ok) return apiError({ _: "No se pudo guardar la formación." }, 502);
    return apiJson({ ok: true, resource, action, id: result.value.id });
  }

  return apiError(
    { resource: "Recurso no soportado. Usa associate, offer, trainee o training." },
    422,
  );
}
