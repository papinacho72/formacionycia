"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  MODALIDADES_COLABORACION,
  MUNICIPIOS_ASOCIADO,
  TIPOS_ENTIDAD,
  type PublicAssociate,
} from "@/lib/associate-types";
import { btnPrimary, errorText, input, label } from "@/lib/styles";

interface Props {
  associate: PublicAssociate;
}

/** Editable corporate ficha. Email and convenio status stay server-owned. */
export function FichaAsociadoForm({ associate }: Props) {
  const router = useRouter();
  const [values, setValues] = useState({
    razonSocial: associate.razonSocial,
    nombreComercial: associate.nombreComercial,
    cif: associate.cif,
    tipoEntidad: associate.tipoEntidad,
    municipio: associate.municipio,
    personaContacto: associate.personaContacto,
    telefono: associate.telefono,
    modalidades: associate.modalidades,
    sede: associate.sede,
    aulas: String(associate.aulas),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [message, setMessage] = useState("");

  function toggleModalidad(modalidad: string) {
    setValues((current) => ({
      ...current,
      modalidades: current.modalidades.includes(modalidad)
        ? current.modalidades.filter((item) => item !== modalidad)
        : [...current.modalidades, modalidad],
    }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setErrors({});
    setMessage("");

    try {
      const response = await fetch("/api/asociados/perfil", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          aulas: values.aulas === "" ? 0 : Number(values.aulas),
        }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { _: "No hemos podido guardar la ficha." });
        setStatus("error");
        return;
      }

      setStatus("idle");
      setMessage(data.message ?? "Ficha actualizada.");
      router.refresh();
    } catch {
      setStatus("error");
      setMessage("Fallo de conexión. Inténtalo de nuevo.");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="ficha-razon-social">
            Razón social <span aria-hidden="true">*</span>
          </label>
          <input
            id="ficha-razon-social"
            className={`${input} mt-1.5`}
            value={values.razonSocial}
            onChange={(event) =>
              setValues((current) => ({ ...current, razonSocial: event.target.value }))
            }
            aria-invalid={Boolean(errors.razonSocial)}
            aria-describedby={errors.razonSocial ? "ficha-razon-social-error" : undefined}
          />
          {errors.razonSocial ? (
            <p id="ficha-razon-social-error" className={errorText}>
              {errors.razonSocial}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="ficha-nombre-comercial">
            Nombre comercial
          </label>
          <input
            id="ficha-nombre-comercial"
            className={`${input} mt-1.5`}
            value={values.nombreComercial}
            onChange={(event) =>
              setValues((current) => ({ ...current, nombreComercial: event.target.value }))
            }
          />
        </div>

        <div>
          <label className={label} htmlFor="ficha-cif">
            CIF/NIF <span aria-hidden="true">*</span>
          </label>
          <input
            id="ficha-cif"
            className={`${input} mt-1.5 uppercase`}
            value={values.cif}
            onChange={(event) =>
              setValues((current) => ({ ...current, cif: event.target.value.toUpperCase() }))
            }
            aria-invalid={Boolean(errors.cif)}
            aria-describedby={errors.cif ? "ficha-cif-error" : undefined}
          />
          {errors.cif ? (
            <p id="ficha-cif-error" className={errorText}>
              {errors.cif}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="ficha-tipo-entidad">
            Tipo de entidad <span aria-hidden="true">*</span>
          </label>
          <select
            id="ficha-tipo-entidad"
            className={`${input} mt-1.5`}
            value={values.tipoEntidad}
            onChange={(event) =>
              setValues((current) => ({ ...current, tipoEntidad: event.target.value }))
            }
            aria-invalid={Boolean(errors.tipoEntidad)}
            aria-describedby={errors.tipoEntidad ? "ficha-tipo-entidad-error" : undefined}
          >
            <option value="">Selecciona el tipo</option>
            {TIPOS_ENTIDAD.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
          {errors.tipoEntidad ? (
            <p id="ficha-tipo-entidad-error" className={errorText}>
              {errors.tipoEntidad}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="ficha-municipio">
            Municipio <span aria-hidden="true">*</span>
          </label>
          <select
            id="ficha-municipio"
            className={`${input} mt-1.5`}
            value={values.municipio}
            onChange={(event) =>
              setValues((current) => ({ ...current, municipio: event.target.value }))
            }
            aria-invalid={Boolean(errors.municipio)}
            aria-describedby={errors.municipio ? "ficha-municipio-error" : undefined}
          >
            <option value="">Selecciona el municipio</option>
            {MUNICIPIOS_ASOCIADO.map((municipio) => (
              <option key={municipio} value={municipio}>
                {municipio}
              </option>
            ))}
          </select>
          {errors.municipio ? (
            <p id="ficha-municipio-error" className={errorText}>
              {errors.municipio}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="ficha-persona-contacto">
            Persona de contacto <span aria-hidden="true">*</span>
          </label>
          <input
            id="ficha-persona-contacto"
            className={`${input} mt-1.5`}
            value={values.personaContacto}
            onChange={(event) =>
              setValues((current) => ({ ...current, personaContacto: event.target.value }))
            }
            aria-invalid={Boolean(errors.personaContacto)}
            aria-describedby={
              errors.personaContacto ? "ficha-persona-contacto-error" : undefined
            }
          />
          {errors.personaContacto ? (
            <p id="ficha-persona-contacto-error" className={errorText}>
              {errors.personaContacto}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="ficha-telefono">
            Teléfono
          </label>
          <input
            id="ficha-telefono"
            type="tel"
            className={`${input} mt-1.5`}
            value={values.telefono}
            onChange={(event) =>
              setValues((current) => ({ ...current, telefono: event.target.value }))
            }
            aria-invalid={Boolean(errors.telefono)}
            aria-describedby={errors.telefono ? "ficha-telefono-error" : undefined}
          />
          {errors.telefono ? (
            <p id="ficha-telefono-error" className={errorText}>
              {errors.telefono}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="ficha-aulas">
            Aulas o puestos disponibles
          </label>
          <input
            id="ficha-aulas"
            type="number"
            inputMode="numeric"
            min={0}
            max={50}
            className={`${input} mt-1.5`}
            value={values.aulas}
            onChange={(event) =>
              setValues((current) => ({ ...current, aulas: event.target.value }))
            }
            aria-invalid={Boolean(errors.aulas)}
            aria-describedby={errors.aulas ? "ficha-aulas-error" : undefined}
          />
          {errors.aulas ? (
            <p id="ficha-aulas-error" className={errorText}>
              {errors.aulas}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label className={label} htmlFor="ficha-sede">
          Sede o dirección
        </label>
        <input
          id="ficha-sede"
          className={`${input} mt-1.5`}
          value={values.sede}
          onChange={(event) =>
            setValues((current) => ({ ...current, sede: event.target.value }))
          }
        />
      </div>

      <fieldset aria-describedby={errors.modalidades ? "ficha-modalidades-error" : undefined}>
        <legend className={label}>Modalidad de colaboración</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {MODALIDADES_COLABORACION.map((modalidad, index) => (
            <label
              key={modalidad}
              htmlFor={`ficha-modalidad-${index}`}
              className="flex min-h-11 items-center gap-2.5 rounded-xl border border-surface-300 bg-white px-3.5 py-2.5 text-sm text-ink-800"
            >
              <input
                id={`ficha-modalidad-${index}`}
                type="checkbox"
                checked={values.modalidades.includes(modalidad)}
                onChange={() => toggleModalidad(modalidad)}
                className="size-4 shrink-0 accent-accent-600"
              />
              <span>{modalidad}</span>
            </label>
          ))}
        </div>
        {errors.modalidades ? (
          <p id="ficha-modalidades-error" className={errorText}>
            {errors.modalidades}
          </p>
        ) : null}
      </fieldset>

      {message || errors._ ? (
        <p
          role={errors._ ? "alert" : "status"}
          className={`rounded-xl border p-3 text-sm ${
            errors._
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-cobalt-200 bg-cobalt-50 text-cobalt-800"
          }`}
        >
          {message || errors._}
        </p>
      ) : null}

      <button type="submit" className={btnPrimary} disabled={status === "saving"}>
        {status === "saving" ? "Guardando…" : "Guardar ficha"}
      </button>
    </form>
  );
}
