"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  MODALIDADES_COLABORACION,
  MUNICIPIOS_ASOCIADO,
  TIPOS_ENTIDAD,
} from "@/lib/associate-types";
import { btnPrimary, errorText, input, label } from "@/lib/styles";

type Status = "idle" | "sending" | "error";

const initialValues = {
  razonSocial: "",
  nombreComercial: "",
  cif: "",
  tipoEntidad: "",
  municipio: "",
  personaContacto: "",
  email: "",
  telefono: "",
  password: "",
  modalidades: [] as string[],
  sede: "",
  aulas: "",
  rgpd: false,
  website: "",
};

/**
 * Alta de Entidad Asociada. Creates the associate account (convenio pending),
 * notifies Webycia OS and redirects to `/portal-asociado`.
 */
export function AltaAsociadoForm() {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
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
    setStatus("sending");
    setErrors({});
    setMessage("");

    try {
      const response = await fetch("/api/asociados/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          aulas: values.aulas === "" ? undefined : Number(values.aulas),
        }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        redirect?: string;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { _: "No hemos podido registrar tu entidad." });
        setStatus("error");
        return;
      }

      router.push(data.redirect ?? "/portal-asociado");
      router.refresh();
    } catch {
      setStatus("error");
      setMessage("Fallo de conexión. Revisa tu red e inténtalo de nuevo.");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="aso-razon-social">
            Razón social <span aria-hidden="true">*</span>
          </label>
          <input
            id="aso-razon-social"
            name="razonSocial"
            autoComplete="organization"
            required
            className={`${input} mt-1.5`}
            value={values.razonSocial}
            onChange={(event) =>
              setValues((current) => ({ ...current, razonSocial: event.target.value }))
            }
            aria-invalid={Boolean(errors.razonSocial)}
            aria-describedby={errors.razonSocial ? "aso-razon-social-error" : undefined}
          />
          {errors.razonSocial ? (
            <p id="aso-razon-social-error" className={errorText}>
              {errors.razonSocial}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="aso-nombre-comercial">
            Nombre comercial
          </label>
          <input
            id="aso-nombre-comercial"
            name="nombreComercial"
            className={`${input} mt-1.5`}
            value={values.nombreComercial}
            onChange={(event) =>
              setValues((current) => ({ ...current, nombreComercial: event.target.value }))
            }
            aria-describedby="aso-nombre-comercial-hint"
          />
          <p id="aso-nombre-comercial-hint" className="mt-1.5 text-xs text-ink-600">
            Si lo dejas vacío usamos la razón social.
          </p>
        </div>

        <div>
          <label className={label} htmlFor="aso-cif">
            CIF/NIF <span aria-hidden="true">*</span>
          </label>
          <input
            id="aso-cif"
            name="cif"
            required
            className={`${input} mt-1.5 uppercase`}
            value={values.cif}
            onChange={(event) =>
              setValues((current) => ({ ...current, cif: event.target.value.toUpperCase() }))
            }
            aria-invalid={Boolean(errors.cif)}
            aria-describedby={errors.cif ? "aso-cif-error" : undefined}
          />
          {errors.cif ? (
            <p id="aso-cif-error" className={errorText}>
              {errors.cif}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="aso-tipo-entidad">
            Tipo de entidad <span aria-hidden="true">*</span>
          </label>
          <select
            id="aso-tipo-entidad"
            name="tipoEntidad"
            required
            className={`${input} mt-1.5`}
            value={values.tipoEntidad}
            onChange={(event) =>
              setValues((current) => ({ ...current, tipoEntidad: event.target.value }))
            }
            aria-invalid={Boolean(errors.tipoEntidad)}
            aria-describedby={errors.tipoEntidad ? "aso-tipo-entidad-error" : undefined}
          >
            <option value="">Selecciona el tipo</option>
            {TIPOS_ENTIDAD.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
          {errors.tipoEntidad ? (
            <p id="aso-tipo-entidad-error" className={errorText}>
              {errors.tipoEntidad}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="aso-municipio">
            Municipio <span aria-hidden="true">*</span>
          </label>
          <select
            id="aso-municipio"
            name="municipio"
            required
            className={`${input} mt-1.5`}
            value={values.municipio}
            onChange={(event) =>
              setValues((current) => ({ ...current, municipio: event.target.value }))
            }
            aria-invalid={Boolean(errors.municipio)}
            aria-describedby={errors.municipio ? "aso-municipio-error" : undefined}
          >
            <option value="">Selecciona el municipio</option>
            {MUNICIPIOS_ASOCIADO.map((municipio) => (
              <option key={municipio} value={municipio}>
                {municipio}
              </option>
            ))}
          </select>
          {errors.municipio ? (
            <p id="aso-municipio-error" className={errorText}>
              {errors.municipio}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="aso-persona-contacto">
            Persona de contacto <span aria-hidden="true">*</span>
          </label>
          <input
            id="aso-persona-contacto"
            name="personaContacto"
            autoComplete="name"
            required
            className={`${input} mt-1.5`}
            value={values.personaContacto}
            onChange={(event) =>
              setValues((current) => ({ ...current, personaContacto: event.target.value }))
            }
            aria-invalid={Boolean(errors.personaContacto)}
            aria-describedby={errors.personaContacto ? "aso-persona-contacto-error" : undefined}
          />
          {errors.personaContacto ? (
            <p id="aso-persona-contacto-error" className={errorText}>
              {errors.personaContacto}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="aso-email">
            Correo corporativo <span aria-hidden="true">*</span>
          </label>
          <input
            id="aso-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            className={`${input} mt-1.5`}
            value={values.email}
            onChange={(event) =>
              setValues((current) => ({ ...current, email: event.target.value }))
            }
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "aso-email-error" : undefined}
          />
          {errors.email ? (
            <p id="aso-email-error" className={errorText}>
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="aso-telefono">
            Teléfono
          </label>
          <input
            id="aso-telefono"
            name="telefono"
            type="tel"
            autoComplete="tel"
            className={`${input} mt-1.5`}
            value={values.telefono}
            onChange={(event) =>
              setValues((current) => ({ ...current, telefono: event.target.value }))
            }
            aria-invalid={Boolean(errors.telefono)}
            aria-describedby={errors.telefono ? "aso-telefono-error" : undefined}
          />
          {errors.telefono ? (
            <p id="aso-telefono-error" className={errorText}>
              {errors.telefono}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="aso-password">
            Contraseña <span aria-hidden="true">*</span>
          </label>
          <input
            id="aso-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className={`${input} mt-1.5`}
            value={values.password}
            onChange={(event) =>
              setValues((current) => ({ ...current, password: event.target.value }))
            }
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "aso-password-error" : "aso-password-hint"
            }
          />
          <p id="aso-password-hint" className="mt-1.5 text-xs text-ink-600">
            Mínimo 8 caracteres, con al menos una letra y un número.
          </p>
          {errors.password ? (
            <p id="aso-password-error" className={errorText}>
              {errors.password}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="aso-aulas">
            Aulas o puestos disponibles
          </label>
          <input
            id="aso-aulas"
            name="aulas"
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
            aria-describedby={errors.aulas ? "aso-aulas-error" : undefined}
          />
          {errors.aulas ? (
            <p id="aso-aulas-error" className={errorText}>
              {errors.aulas}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label className={label} htmlFor="aso-sede">
          Sede o dirección
        </label>
        <input
          id="aso-sede"
          name="sede"
          className={`${input} mt-1.5`}
          value={values.sede}
          onChange={(event) =>
            setValues((current) => ({ ...current, sede: event.target.value }))
          }
          aria-invalid={Boolean(errors.sede)}
          aria-describedby={errors.sede ? "aso-sede-error" : undefined}
        />
        {errors.sede ? (
          <p id="aso-sede-error" className={errorText}>
            {errors.sede}
          </p>
        ) : null}
      </div>

      <fieldset aria-describedby={errors.modalidades ? "aso-modalidades-error" : undefined}>
        <legend className={label}>
          Modalidad de colaboración <span aria-hidden="true">*</span>
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {MODALIDADES_COLABORACION.map((modalidad, index) => (
            <label
              key={modalidad}
              htmlFor={`aso-modalidad-${index}`}
              className="flex min-h-11 items-center gap-2.5 rounded-xl border border-surface-300 bg-white px-3.5 py-2.5 text-sm text-ink-800"
            >
              <input
                id={`aso-modalidad-${index}`}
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
          <p id="aso-modalidades-error" className={errorText}>
            {errors.modalidades}
          </p>
        ) : null}
      </fieldset>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="aso-website">No rellenar</label>
        <input
          id="aso-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) =>
            setValues((current) => ({ ...current, website: event.target.value }))
          }
        />
      </div>

      <div>
        <label className="flex items-start gap-2.5 text-sm text-ink-700" htmlFor="aso-rgpd">
          <input
            id="aso-rgpd"
            name="rgpd"
            type="checkbox"
            checked={values.rgpd}
            onChange={(event) =>
              setValues((current) => ({ ...current, rgpd: event.target.checked }))
            }
            aria-invalid={Boolean(errors.rgpd)}
            aria-describedby={errors.rgpd ? "aso-rgpd-error" : undefined}
            className="mt-0.5 size-4 shrink-0 accent-accent-600"
          />
          <span>
            He leído y acepto la{" "}
            <Link
              href="/legal/privacidad"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent-700 underline underline-offset-2"
            >
              política de privacidad
            </Link>{" "}
            y el tratamiento de los datos de la entidad para solicitar el alta y validar el
            convenio en Webycia OS.
          </span>
        </label>
        {errors.rgpd ? (
          <p id="aso-rgpd-error" className={errorText}>
            {errors.rgpd}
          </p>
        ) : null}
      </div>

      {message || errors._ ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {message || errors._}
        </p>
      ) : null}

      <button type="submit" className={`${btnPrimary} w-full`} disabled={status === "sending"}>
        {status === "sending" ? "Enviando solicitud…" : "Solicitar alta como entidad asociada"}
      </button>

      <p className="text-center text-sm text-ink-700">
        ¿Ya tienes cuenta de entidad?{" "}
        <Link
          href="/entrar?rol=empresa"
          className="font-semibold text-accent-700 underline underline-offset-2"
        >
          Entrar al portal asociado
        </Link>
        .
      </p>
    </form>
  );
}
