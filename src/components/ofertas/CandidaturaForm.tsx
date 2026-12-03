"use client";

import { useState, type FormEvent } from "react";

import type { Oferta } from "@/lib/types";
import { DISPONIBILIDAD } from "@/lib/options";
import { btnPrimary, errorText, input, label } from "@/lib/styles";

type Status = "idle" | "sending" | "success" | "error";

interface Props {
  oferta: Oferta;
  studentName?: string | null;
  studentEmail?: string | null;
}

const initial = {
  nombre: "",
  email: "",
  telefono: "",
  disponibilidad: "",
  mensaje: "",
  privacidad: false,
  website: "",
};

export function CandidaturaForm({
  oferta,
  studentName = null,
  studentEmail = null,
}: Props) {
  const resetValues = () => ({
    ...initial,
    nombre: studentName ?? "",
    email: studentEmail ?? "",
  });
  const [values, setValues] = useState(resetValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMessage, setServerMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setErrors({});

    try {
      const response = await fetch("/api/candidaturas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ofertaId: oferta.id,
          nombre: values.nombre,
          email: values.email,
          telefono: values.telefono,
          disponibilidad: values.disponibilidad,
          mensaje: values.mensaje,
          privacidad: values.privacidad,
          website: values.website,
        }),
      });

      const data = (await response.json()) as {
        ok: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { _: "No hemos podido enviar la candidatura." });
        setServerMessage(
          response.status === 429
            ? "Demasiados envíos seguidos. Espera un minuto e inténtalo de nuevo."
            : "",
        );
        setStatus("error");
        return;
      }

      setStatus("success");
      setServerMessage(data.message ?? "Candidatura recibida.");
      setValues(resetValues());
    } catch {
      setStatus("error");
      setServerMessage("Ha fallado la conexión. Revisa tu red e inténtalo otra vez.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-accent-200 bg-accent-50 p-6" role="status">
        <h3 className="font-display text-lg font-semibold text-accent-800">
          Candidatura enviada
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-accent-800">{serverMessage}</p>
        <p className="mt-2 text-sm text-accent-800">
          Te responderemos en menos de 48 horas laborables. Puedes cerrar esta ventana.
        </p>
        {studentName ? (
          <p className="mt-2 text-sm text-accent-800">
            La tienes guardada en Mis Candidaturas dentro de Mi Campus.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="cand-nombre">
            Nombre y apellidos <span aria-hidden="true">*</span>
          </label>
          <input
            id="cand-nombre"
            name="nombre"
            autoComplete="name"
            required
            className={`${input} mt-1.5`}
            value={values.nombre}
            onChange={(event) => setValues((v) => ({ ...v, nombre: event.target.value }))}
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? "cand-nombre-error" : undefined}
          />
          {errors.nombre ? (
            <p id="cand-nombre-error" className={errorText}>
              {errors.nombre}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="cand-email">
            Correo electrónico <span aria-hidden="true">*</span>
          </label>
          <input
            id="cand-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            className={`${input} mt-1.5`}
            value={values.email}
            onChange={(event) => setValues((v) => ({ ...v, email: event.target.value }))}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "cand-email-error" : undefined}
          />
          {errors.email ? (
            <p id="cand-email-error" className={errorText}>
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="cand-telefono">
            Teléfono <span className="font-normal text-ink-600">(opcional)</span>
          </label>
          <input
            id="cand-telefono"
            name="telefono"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={`${input} mt-1.5`}
            value={values.telefono}
            onChange={(event) => setValues((v) => ({ ...v, telefono: event.target.value }))}
            aria-invalid={Boolean(errors.telefono)}
            aria-describedby={errors.telefono ? "cand-telefono-error" : undefined}
          />
          {errors.telefono ? (
            <p id="cand-telefono-error" className={errorText}>
              {errors.telefono}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="cand-disponibilidad">
            Disponibilidad <span aria-hidden="true">*</span>
          </label>
          <select
            id="cand-disponibilidad"
            name="disponibilidad"
            required
            className={`${input} mt-1.5`}
            value={values.disponibilidad}
            onChange={(event) =>
              setValues((v) => ({ ...v, disponibilidad: event.target.value }))
            }
            aria-invalid={Boolean(errors.disponibilidad)}
            aria-describedby={errors.disponibilidad ? "cand-disponibilidad-error" : undefined}
          >
            <option value="">Selecciona una opción</option>
            {DISPONIBILIDAD.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.disponibilidad ? (
            <p id="cand-disponibilidad-error" className={errorText}>
              {errors.disponibilidad}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label className={label} htmlFor="cand-mensaje">
          ¿Por qué esta oferta y qué puedes aportar? <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="cand-mensaje"
          name="mensaje"
          rows={4}
          required
          className={`${input} mt-1.5 resize-y`}
          placeholder="Cuéntanos en dos o tres frases tu punto de partida y lo que quieres aprender. Sin florituras."
          value={values.mensaje}
          onChange={(event) => setValues((v) => ({ ...v, mensaje: event.target.value }))}
          aria-invalid={Boolean(errors.mensaje)}
          aria-describedby={errors.mensaje ? "cand-mensaje-error" : "cand-mensaje-hint"}
        />
        <p id="cand-mensaje-hint" className="mt-1.5 text-xs text-ink-600">
          Mínimo 20 caracteres. Este mensaje llega directamente a la empresa.
        </p>
        {errors.mensaje ? (
          <p id="cand-mensaje-error" className={errorText}>
            {errors.mensaje}
          </p>
        ) : null}
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="cand-website">No rellenar este campo</label>
        <input
          id="cand-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) => setValues((v) => ({ ...v, website: event.target.value }))}
        />
      </div>

      <div>
        <label className="flex items-start gap-2.5 text-sm text-ink-700" htmlFor="cand-privacidad">
          <input
            id="cand-privacidad"
            name="privacidad"
            type="checkbox"
            checked={values.privacidad}
            onChange={(event) =>
              setValues((v) => ({ ...v, privacidad: event.target.checked }))
            }
            aria-invalid={Boolean(errors.privacidad)}
            aria-describedby={errors.privacidad ? "cand-privacidad-error" : undefined}
            className="mt-0.5 size-4 shrink-0 accent-accent-600"
          />
          <span>
            He leído y acepto la{" "}
            <a
              href="/legal/privacidad"
              className="font-semibold text-accent-700 underline underline-offset-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              política de privacidad
            </a>{" "}
            y el tratamiento de mis datos para esta candidatura.
          </span>
        </label>
        {errors.privacidad ? (
          <p id="cand-privacidad-error" className={errorText}>
            {errors.privacidad}
          </p>
        ) : null}
      </div>

      {serverMessage ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {serverMessage}
        </p>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <button type="submit" className={btnPrimary} disabled={status === "sending"}>
          {status === "sending" ? "Enviando…" : "Enviar candidatura"}
        </button>
        <p className="text-xs text-ink-600">
          {studentName
            ? "Vinculada a tu cuenta de Mi Campus."
            : "Sin cuenta. Sin coste. Respuesta en 48 h laborables."}
        </p>
      </div>
    </form>
  );
}
