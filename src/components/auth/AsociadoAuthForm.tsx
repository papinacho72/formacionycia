"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { btnPrimary, errorText, input, label } from "@/lib/styles";

interface Props {
  nextPath?: string;
}

/** Login for the associate portal. Never touches the student session endpoint. */
export function AsociadoAuthForm({ nextPath }: Props) {
  const router = useRouter();
  const [values, setValues] = useState({ email: "", password: "", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setErrors({});
    setMessage("");

    try {
      const response = await fetch("/api/asociados/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await response.json()) as {
        ok: boolean;
        redirect?: string;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { _: "No hemos podido iniciar la sesión." });
        setStatus("error");
        return;
      }

      const target =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : data.redirect ?? "/portal-asociado";
      router.push(target);
      router.refresh();
    } catch {
      setStatus("error");
      setMessage("Fallo de conexión. Revisa tu red e inténtalo de nuevo.");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <label className={label} htmlFor="aso-login-email">
          Correo corporativo <span aria-hidden="true">*</span>
        </label>
        <input
          id="aso-login-email"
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
          aria-describedby={errors.email ? "aso-login-email-error" : undefined}
        />
        {errors.email ? (
          <p id="aso-login-email-error" className={errorText}>
            {errors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label className={label} htmlFor="aso-login-password">
          Contraseña <span aria-hidden="true">*</span>
        </label>
        <input
          id="aso-login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={`${input} mt-1.5`}
          value={values.password}
          onChange={(event) =>
            setValues((current) => ({ ...current, password: event.target.value }))
          }
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "aso-login-password-error" : undefined}
        />
        {errors.password ? (
          <p id="aso-login-password-error" className={errorText}>
            {errors.password}
          </p>
        ) : null}
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="aso-login-website">No rellenar</label>
        <input
          id="aso-login-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) =>
            setValues((current) => ({ ...current, website: event.target.value }))
          }
        />
      </div>

      {message || errors._ ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {message || errors._}
        </p>
      ) : null}

      <button type="submit" className={`${btnPrimary} w-full`} disabled={status === "sending"}>
        {status === "sending" ? "Entrando…" : "Entrar al portal asociado"}
      </button>

      <p className="text-center text-sm text-ink-700">
        ¿Todavía no sois entidad asociada?{" "}
        <Link
          href="/empresas-alianzas#alta-asociado"
          className="font-semibold text-accent-700 underline underline-offset-2"
        >
          Solicitar el alta
        </Link>
        .
      </p>
    </form>
  );
}
