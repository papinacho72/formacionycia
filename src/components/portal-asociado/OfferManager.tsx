"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  MUNICIPIOS_ASOCIADO,
  OFERTA_ESTADO_LABEL,
  type AssociateCandidate,
  type AssociateOffer,
} from "@/lib/associate-types";
import { formatFecha } from "@/lib/format";
import {
  badgeAccent,
  badgeCobalt,
  badgeSlate,
  btnPrimary,
  btnSecondary,
  btnSmall,
  card,
  errorText,
  input,
  label,
} from "@/lib/styles";

const MODALIDADES_OFERTA = ["Presencial", "Híbrido", "Remoto"] as const;
const TIPOS_OFERTA = [
  "Prácticas curriculares",
  "Prácticas extracurriculares",
  "Contrato formación",
  "Junior",
] as const;
const AREAS_OFERTA = [
  "Desarrollo Web & IA",
  "Data Science",
  "Ciberseguridad",
  "Diseño Digital",
] as const;

interface Props {
  offers: AssociateOffer[];
  candidatesByOffer: Record<string, AssociateCandidate[]>;
  convenioActive: boolean;
}

const emptyOffer = {
  titulo: "",
  municipio: "",
  modalidad: "",
  tipo: "",
  area: "",
  duracion: "",
  jornada: "",
  incorporacion: "",
  compensacion: "",
  plazas: "1",
  descripcion: "",
  responsabilidades: "",
  requisitos: "",
};

type OfferValues = typeof emptyOffer;

function badgeFor(estado: AssociateOffer["estado"]) {
  if (estado === "published") return badgeAccent;
  if (estado === "review") return badgeCobalt;
  return badgeSlate;
}

function valuesOf(offer: AssociateOffer): OfferValues {
  return {
    titulo: offer.titulo,
    municipio: offer.municipio,
    modalidad: offer.modalidad,
    tipo: offer.tipo,
    area: offer.area,
    duracion: offer.duracion,
    jornada: offer.jornada,
    incorporacion: offer.incorporacion,
    compensacion: offer.compensacion,
    plazas: String(offer.plazas),
    descripcion: offer.descripcion,
    responsabilidades: offer.responsabilidades.join("\n"),
    requisitos: offer.requisitos.join("\n"),
  };
}

/**
 * Associate offer manager: create drafts, send them to review, publish when the
 * convenio is active and inspect candidates. Publishing is what makes an offer
 * visible in `/ofertas`.
 */
export function OfferManager({ offers, candidatesByOffer, convenioActive }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<OfferValues>(emptyOffer);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [message, setMessage] = useState("");

  function startCreate() {
    setEditingId(null);
    setValues(emptyOffer);
    setErrors({});
    setMessage("");
    setOpen(true);
  }

  function startEdit(offer: AssociateOffer) {
    setEditingId(offer.id);
    setValues(valuesOf(offer));
    setErrors({});
    setMessage("");
    setOpen(true);
  }

  function payload() {
    return {
      ...values,
      plazas: values.plazas === "" ? 1 : Number(values.plazas),
      responsabilidades: values.responsabilidades
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      requisitos: values.requisitos
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setErrors({});
    setMessage("");

    const intent = new FormData(event.currentTarget).get("intent");
    const toReview = intent === "review";

    const endpoint = editingId
      ? `/api/asociados/ofertas/${editingId}`
      : "/api/asociados/ofertas";

    try {
      const response = await fetch(endpoint, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload(),
          estado: toReview && !editingId ? "review" : undefined,
        }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { _: "No hemos podido guardar la vacante." });
        setStatus("error");
        return;
      }

      setOpen(false);
      setEditingId(null);
      setValues(emptyOffer);
      setStatus("idle");
      router.refresh();
    } catch {
      setStatus("error");
      setMessage("Fallo de conexión. Inténtalo de nuevo.");
    }
  }

  async function changeEstado(offer: AssociateOffer, estado: AssociateOffer["estado"]) {
    setMessage("");
    try {
      const response = await fetch(`/api/asociados/ofertas/${offer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setMessage(
          data.errors?.estado ??
            data.errors?._ ??
            "No hemos podido actualizar el estado de la vacante.",
        );
        return;
      }
      setMessage(data.message ?? "Vacante actualizada.");
      router.refresh();
    } catch {
      setMessage("Fallo de conexión. Inténtalo de nuevo.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-700">
          Las vacantes pasan a revisión y se publican en{" "}
          <a
            href="/ofertas"
            className="font-semibold text-accent-700 underline underline-offset-2"
          >
            la bolsa de empleo
          </a>
          .
        </p>
        <button type="button" onClick={startCreate} className={btnPrimary}>
          {open ? "Cerrar formulario" : "Publicar nueva vacante"}
        </button>
      </div>

      {message ? (
        <p role="status" className="rounded-xl border border-cobalt-200 bg-cobalt-50 p-3 text-sm text-cobalt-800">
          {message}
        </p>
      ) : null}

      {open ? (
        <form onSubmit={submit} noValidate className={`${card} p-5 sm:p-6`}>
          <h3 className="font-display text-lg font-semibold text-ink-900">
            {editingId ? "Editar vacante" : "Nueva vacante"}
          </h3>
          <p className="mt-1 text-sm text-ink-700">
            Los campos con <span aria-hidden="true">*</span> son obligatorios.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={label} htmlFor="oferta-titulo">
                Título de la vacante <span aria-hidden="true">*</span>
              </label>
              <input
                id="oferta-titulo"
                className={`${input} mt-1.5`}
                value={values.titulo}
                onChange={(event) =>
                  setValues((current) => ({ ...current, titulo: event.target.value }))
                }
                aria-invalid={Boolean(errors.titulo)}
                aria-describedby={errors.titulo ? "oferta-titulo-error" : undefined}
              />
              {errors.titulo ? (
                <p id="oferta-titulo-error" className={errorText}>
                  {errors.titulo}
                </p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="oferta-municipio">
                Municipio <span aria-hidden="true">*</span>
              </label>
              <select
                id="oferta-municipio"
                className={`${input} mt-1.5`}
                value={values.municipio}
                onChange={(event) =>
                  setValues((current) => ({ ...current, municipio: event.target.value }))
                }
                aria-invalid={Boolean(errors.municipio)}
                aria-describedby={errors.municipio ? "oferta-municipio-error" : undefined}
              >
                <option value="">Selecciona el municipio</option>
                {MUNICIPIOS_ASOCIADO.map((municipio) => (
                  <option key={municipio} value={municipio}>
                    {municipio}
                  </option>
                ))}
              </select>
              {errors.municipio ? (
                <p id="oferta-municipio-error" className={errorText}>
                  {errors.municipio}
                </p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="oferta-modalidad">
                Modalidad <span aria-hidden="true">*</span>
              </label>
              <select
                id="oferta-modalidad"
                className={`${input} mt-1.5`}
                value={values.modalidad}
                onChange={(event) =>
                  setValues((current) => ({ ...current, modalidad: event.target.value }))
                }
                aria-invalid={Boolean(errors.modalidad)}
                aria-describedby={errors.modalidad ? "oferta-modalidad-error" : undefined}
              >
                <option value="">Selecciona la modalidad</option>
                {MODALIDADES_OFERTA.map((modalidad) => (
                  <option key={modalidad} value={modalidad}>
                    {modalidad}
                  </option>
                ))}
              </select>
              {errors.modalidad ? (
                <p id="oferta-modalidad-error" className={errorText}>
                  {errors.modalidad}
                </p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="oferta-tipo">
                Tipo de oferta <span aria-hidden="true">*</span>
              </label>
              <select
                id="oferta-tipo"
                className={`${input} mt-1.5`}
                value={values.tipo}
                onChange={(event) =>
                  setValues((current) => ({ ...current, tipo: event.target.value }))
                }
                aria-invalid={Boolean(errors.tipo)}
                aria-describedby={errors.tipo ? "oferta-tipo-error" : undefined}
              >
                <option value="">Selecciona el tipo</option>
                {TIPOS_OFERTA.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
              {errors.tipo ? (
                <p id="oferta-tipo-error" className={errorText}>
                  {errors.tipo}
                </p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="oferta-area">
                Área <span aria-hidden="true">*</span>
              </label>
              <select
                id="oferta-area"
                className={`${input} mt-1.5`}
                value={values.area}
                onChange={(event) =>
                  setValues((current) => ({ ...current, area: event.target.value }))
                }
                aria-invalid={Boolean(errors.area)}
                aria-describedby={errors.area ? "oferta-area-error" : undefined}
              >
                <option value="">Selecciona el área</option>
                {AREAS_OFERTA.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
              {errors.area ? (
                <p id="oferta-area-error" className={errorText}>
                  {errors.area}
                </p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="oferta-plazas">
                Plazas <span aria-hidden="true">*</span>
              </label>
              <input
                id="oferta-plazas"
                type="number"
                inputMode="numeric"
                min={1}
                max={20}
                className={`${input} mt-1.5`}
                value={values.plazas}
                onChange={(event) =>
                  setValues((current) => ({ ...current, plazas: event.target.value }))
                }
                aria-invalid={Boolean(errors.plazas)}
                aria-describedby={errors.plazas ? "oferta-plazas-error" : undefined}
              />
              {errors.plazas ? (
                <p id="oferta-plazas-error" className={errorText}>
                  {errors.plazas}
                </p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="oferta-duracion">
                Duración <span aria-hidden="true">*</span>
              </label>
              <input
                id="oferta-duracion"
                className={`${input} mt-1.5`}
                placeholder="4 meses · 20 h/semana"
                value={values.duracion}
                onChange={(event) =>
                  setValues((current) => ({ ...current, duracion: event.target.value }))
                }
                aria-invalid={Boolean(errors.duracion)}
                aria-describedby={errors.duracion ? "oferta-duracion-error" : undefined}
              />
              {errors.duracion ? (
                <p id="oferta-duracion-error" className={errorText}>
                  {errors.duracion}
                </p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="oferta-jornada">
                Jornada <span aria-hidden="true">*</span>
              </label>
              <input
                id="oferta-jornada"
                className={`${input} mt-1.5`}
                placeholder="Tardes, compatible con clase"
                value={values.jornada}
                onChange={(event) =>
                  setValues((current) => ({ ...current, jornada: event.target.value }))
                }
                aria-invalid={Boolean(errors.jornada)}
                aria-describedby={errors.jornada ? "oferta-jornada-error" : undefined}
              />
              {errors.jornada ? (
                <p id="oferta-jornada-error" className={errorText}>
                  {errors.jornada}
                </p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="oferta-incorporacion">
                Incorporación <span aria-hidden="true">*</span>
              </label>
              <input
                id="oferta-incorporacion"
                className={`${input} mt-1.5`}
                placeholder="Enero 2027"
                value={values.incorporacion}
                onChange={(event) =>
                  setValues((current) => ({ ...current, incorporacion: event.target.value }))
                }
                aria-invalid={Boolean(errors.incorporacion)}
                aria-describedby={
                  errors.incorporacion ? "oferta-incorporacion-error" : undefined
                }
              />
              {errors.incorporacion ? (
                <p id="oferta-incorporacion-error" className={errorText}>
                  {errors.incorporacion}
                </p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="oferta-compensacion">
                Compensación <span aria-hidden="true">*</span>
              </label>
              <input
                id="oferta-compensacion"
                className={`${input} mt-1.5`}
                placeholder="Bolsa de prácticas 420 €/mes"
                value={values.compensacion}
                onChange={(event) =>
                  setValues((current) => ({ ...current, compensacion: event.target.value }))
                }
                aria-invalid={Boolean(errors.compensacion)}
                aria-describedby={
                  errors.compensacion ? "oferta-compensacion-error" : undefined
                }
              />
              {errors.compensacion ? (
                <p id="oferta-compensacion-error" className={errorText}>
                  {errors.compensacion}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-4">
            <label className={label} htmlFor="oferta-descripcion">
              Descripción <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="oferta-descripcion"
              rows={4}
              className={`${input} mt-1.5`}
              value={values.descripcion}
              onChange={(event) =>
                setValues((current) => ({ ...current, descripcion: event.target.value }))
              }
              aria-invalid={Boolean(errors.descripcion)}
              aria-describedby={errors.descripcion ? "oferta-descripcion-error" : undefined}
            />
            {errors.descripcion ? (
              <p id="oferta-descripcion-error" className={errorText}>
                {errors.descripcion}
              </p>
            ) : null}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="oferta-responsabilidades">
                Responsabilidades
              </label>
              <textarea
                id="oferta-responsabilidades"
                rows={4}
                className={`${input} mt-1.5`}
                placeholder="Una por línea"
                value={values.responsabilidades}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    responsabilidades: event.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className={label} htmlFor="oferta-requisitos">
                Requisitos
              </label>
              <textarea
                id="oferta-requisitos"
                rows={4}
                className={`${input} mt-1.5`}
                placeholder="Uno por línea"
                value={values.requisitos}
                onChange={(event) =>
                  setValues((current) => ({ ...current, requisitos: event.target.value }))
                }
              />
            </div>
          </div>

          {message || errors._ ? (
            <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {message || errors._}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              name="intent"
              value="draft"
              className={btnPrimary}
              disabled={status === "saving"}
            >
              {status === "saving"
                ? "Guardando…"
                : editingId
                  ? "Guardar cambios"
                  : "Guardar borrador"}
            </button>
            {!editingId ? (
              <button
                type="submit"
                name="intent"
                value="review"
                className={btnSecondary}
                disabled={status === "saving"}
              >
                Enviar a revisión
              </button>
            ) : null}
            <button
              type="button"
              className={btnSecondary}
              onClick={() => {
                setOpen(false);
                setEditingId(null);
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : null}

      {offers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-surface-300 bg-white p-6 text-sm leading-relaxed text-ink-700">
          Todavía no has publicado ninguna vacante. Crea la primera y quedará en revisión antes
          de aparecer en la bolsa de empleo.
        </div>
      ) : (
        <ul className="space-y-3">
          {offers.map((offer) => {
            const candidates = candidatesByOffer[offer.id] ?? [];
            const editable = offer.estado === "draft" || offer.estado === "review";
            return (
              <li key={offer.id} className={`${card} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-ink-900">
                      {offer.titulo}
                    </h3>
                    <p className="mt-1 text-sm text-ink-700">
                      {offer.municipio} · {offer.modalidad} · {offer.tipo} · {offer.plazas}{" "}
                      {offer.plazas === 1 ? "plaza" : "plazas"}
                    </p>
                  </div>
                  <span className={badgeFor(offer.estado)}>
                    {OFERTA_ESTADO_LABEL[offer.estado]}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {editable ? (
                    <button
                      type="button"
                      className={btnSmall}
                      onClick={() => startEdit(offer)}
                    >
                      Editar
                    </button>
                  ) : null}
                  {offer.estado === "draft" ? (
                    <button
                      type="button"
                      className={btnSmall}
                      onClick={() => changeEstado(offer, "review")}
                    >
                      Enviar a revisión
                    </button>
                  ) : null}
                  {offer.estado === "review" ? (
                    <>
                      <button
                        type="button"
                        className={btnSmall}
                        onClick={() => changeEstado(offer, "published")}
                        disabled={!convenioActive}
                        title={
                          convenioActive
                            ? undefined
                            : "Tu convenio debe estar activo para publicar."
                        }
                      >
                        Publicar en /ofertas
                      </button>
                      <button
                        type="button"
                        className={btnSmall}
                        onClick={() => changeEstado(offer, "draft")}
                      >
                        Volver a borrador
                      </button>
                    </>
                  ) : null}
                  {offer.estado === "published" ? (
                    <button
                      type="button"
                      className={btnSmall}
                      onClick={() => changeEstado(offer, "closed")}
                    >
                      Cerrar vacante
                    </button>
                  ) : null}
                  {offer.estado === "review" && !convenioActive ? (
                    <p className="text-xs font-medium text-ink-600">
                      Convenio en validación: Webycia OS debe activarlo antes de publicar.
                    </p>
                  ) : null}
                </div>

                <div className="mt-4 rounded-xl border border-surface-200 bg-surface-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-600">
                    Candidaturas ({candidates.length})
                  </p>
                  {candidates.length === 0 ? (
                    <p className="mt-2 text-sm text-ink-700">
                      Aún no hay candidaturas. Cuando alguien aplique desde /ofertas aparecerá
                      aquí con sus datos de contacto.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-3">
                      {candidates.map((candidate) => (
                        <li
                          key={candidate.id}
                          className="rounded-lg border border-surface-200 bg-white p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-ink-900">
                              {candidate.name}
                            </p>
                            <span className={badgeSlate}>{candidate.status}</span>
                          </div>
                          <p className="mt-1 break-all text-xs text-ink-700">
                            {candidate.email}
                            {candidate.availability ? ` · ${candidate.availability}` : ""}
                          </p>
                          {candidate.message ? (
                            <details className="mt-2">
                              <summary className="cursor-pointer text-xs font-semibold text-accent-700">
                                Ver mensaje
                              </summary>
                              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                                {candidate.message}
                              </p>
                            </details>
                          ) : null}
                          <p className="mt-1 text-[0.7rem] text-ink-500">
                            Recibida el {formatFecha(candidate.createdAt.slice(0, 10))}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
