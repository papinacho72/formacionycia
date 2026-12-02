"use client";

import { useState, type FormEvent } from "react";

import { TIPOS_CONTACTO } from "@/lib/options";
import { btnPrimary, errorText, input, label } from "@/lib/styles";

const initial = {
  empresa: "",
  nombre: "",
  email: "",
  tipo: "",
  mensaje: "",
  privacidad: false,
  website: "",
};

export function ContactoEmpresaForm() {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setErrors({});

    try {
      const response = await fetch("/api/contacto-empresa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await response.json()) as {
        ok: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { _: "No hemos podido enviar la solicitud." });
        setStatus("error");
        setMessage(
          response.status === 429
            ? "Demasiadas solicitudes seguidas. Espera unos minutos."
            : "",
        );
        return;
      }

      setStatus("success");
      setMessage(data.message ?? "Solicitud recibida.");
      setValues(initial);
    } catch {
      setStatus("error");
      setMessage("Fallo de conexión. Inténtalo de nuevo.");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-2xl border border-accent-200 bg-accent-50 p-6">
        <h3 className="font-display text-lg font-semibold text-accent-800">Solicitud recibida</h3>
        <p className="mt-2 text-sm leading-relaxed text-accent-800">{message}</p>
        <p className="mt-2 text-sm text-accent-800">
          Si prefieres escribir directamente, usa el correo del pie de página.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="empresa-nombre">
            Empresa o centro <span aria-hidden="true">*</span>
          </label>
          <input
            id="empresa-nombre"
            className={`${input} mt-1.5`}
            autoComplete="organization"
            required
            value={values.empresa}
            onChange={(event) =>
              setValues((current) => ({ ...current, empresa: event.target.value }))
            }
            aria-invalid={Boolean(errors.empresa)}
            aria-describedby={errors.empresa ? "empresa-nombre-error" : undefined}
          />
          {errors.empresa ? (
            <p id="empresa-nombre-error" className={errorText}>
              {errors.empresa}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="empresa-persona">
            Tu nombre <span aria-hidden="true">*</span>
          </label>
          <input
            id="empresa-persona"
            className={`${input} mt-1.5`}
            autoComplete="name"
            required
            value={values.nombre}
            onChange={(event) =>
              setValues((current) => ({ ...current, nombre: event.target.value }))
            }
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? "empresa-persona-error" : undefined}
          />
          {errors.nombre ? (
            <p id="empresa-persona-error" className={errorText}>
              {errors.nombre}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="empresa-email">
            Correo profesional <span aria-hidden="true">*</span>
          </label>
          <input
            id="empresa-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            className={`${input} mt-1.5`}
            required
            value={values.email}
            onChange={(event) =>
              setValues((current) => ({ ...current, email: event.target.value }))
            }
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "empresa-email-error" : undefined}
          />
          {errors.email ? (
            <p id="empresa-email-error" className={errorText}>
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label className={label} htmlFor="empresa-tipo">
            Tipo de organización <span aria-hidden="true">*</span>
          </label>
          <select
            id="empresa-tipo"
            className={`${input} mt-1.5`}
            required
            value={values.tipo}
            onChange={(event) =>
              setValues((current) => ({ ...current, tipo: event.target.value }))
            }
            aria-invalid={Boolean(errors.tipo)}
            aria-describedby={errors.tipo ? "empresa-tipo-error" : undefined}
          >
            <option value="">Selecciona una opción</option>
            {TIPOS_CONTACTO.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
          {errors.tipo ? (
            <p id="empresa-tipo-error" className={errorText}>
              {errors.tipo}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label className={label} htmlFor="empresa-mensaje">
          ¿Qué necesitas? <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="empresa-mensaje"
          rows={4}
          className={`${input} mt-1.5 resize-y`}
          required
          placeholder="Convenio de prácticas, talento junior, formación FUNDAE, reto para el hackathon… Cuéntanos el contexto y los plazos."
          value={values.mensaje}
          onChange={(event) =>
            setValues((current) => ({ ...current, mensaje: event.target.value }))
          }
          aria-invalid={Boolean(errors.mensaje)}
          aria-describedby={errors.mensaje ? "empresa-mensaje-error" : undefined}
        />
        {errors.mensaje ? (
          <p id="empresa-mensaje-error" className={errorText}>
            {errors.mensaje}
          </p>
        ) : null}
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="empresa-website">No rellenar</label>
        <input
          id="empresa-website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) =>
            setValues((current) => ({ ...current, website: event.target.value }))
          }
        />
      </div>

      <div>
        <label className="flex items-start gap-2.5 text-sm text-ink-700" htmlFor="empresa-privacidad">
          <input
            id="empresa-privacidad"
            type="checkbox"
            checked={values.privacidad}
            onChange={(event) =>
              setValues((current) => ({ ...current, privacidad: event.target.checked }))
            }
            className="mt-0.5 size-4 shrink-0 accent-accent-600"
            required
            aria-invalid={Boolean(errors.privacidad)}
          />
          <span>
            Acepto la{" "}
            <a
              href="/legal/privacidad"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent-700 underline underline-offset-2"
            >
              política de privacidad
            </a>{" "}
            y el tratamiento de mis datos para responder a esta solicitud.
          </span>
        </label>
        {errors.privacidad ? <p className={errorText}>{errors.privacidad}</p> : null}
      </div>

      {message ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {message}
        </p>
      ) : null}

      <button type="submit" className={btnPrimary} disabled={status === "sending"}>
        {status === "sending" ? "Enviando…" : "Enviar solicitud"}
      </button>
      <p className="text-xs text-ink-600">
        Respondemos en menos de 48 horas laborables. Sin compromiso y sin llamadas frías.
      </p>
    </form>
  );
}
