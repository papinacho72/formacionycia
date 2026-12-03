"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  AREAS_INTERES,
  MUNICIPIOS_ALUMNO,
  NIVELES_ALUMNO,
  PERFILES_ALUMNO,
} from "@/lib/student-types";
import { btnPrimary, errorText, input, label } from "@/lib/styles";

type Mode = "login" | "register";
type Status = "idle" | "sending" | "error";

interface Props {
  mode: Mode;
  nextPath?: string;
}

const initialValues = {
  fullName: "",
  email: "",
  password: "",
  municipality: "",
  profile: "",
  level: "",
  areas: [] as string[],
  rgpd: false,
  website: "",
};

export function AuthForm({ mode, nextPath }: Props) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const isRegister = mode === "register";

  function toggleArea(area: string) {
    setValues((current) => ({
      ...current,
      areas: current.areas.includes(area)
        ? current.areas.filter((item) => item !== area)
        : [...current.areas, area],
    }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setErrors({});
    setMessage("");

    const endpoint = isRegister ? "/api/alumnos/registro" : "/api/alumnos/login";
    const payload = isRegister
      ? {
          fullName: values.fullName,
          email: values.email,
          password: values.password,
          municipality: values.municipality,
          profile: values.profile,
          level: values.level,
          areas: values.areas,
          rgpd: values.rgpd,
          website: values.website,
        }
      : {
          email: values.email,
          password: values.password,
          website: values.website,
        };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        ok: boolean;
        redirect?: string;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { _: "No hemos podido completar la operación." });
        setStatus("error");
        return;
      }

      const target =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : data.redirect ?? "/mi-campus";
      router.push(target);
      router.refresh();
    } catch {
      setStatus("error");
      setMessage("Fallo de conexión. Revisa tu red e inténtalo de nuevo.");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {isRegister ? (
        <div>
          <label className={label} htmlFor="alumno-nombre">
            Nombre completo <span aria-hidden="true">*</span>
          </label>
          <input
            id="alumno-nombre"
            name="fullName"
            autoComplete="name"
            required
            className={`${input} mt-1.5`}
            value={values.fullName}
            onChange={(event) =>
              setValues((current) => ({ ...current, fullName: event.target.value }))
            }
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "alumno-nombre-error" : undefined}
          />
          {errors.fullName ? (
            <p id="alumno-nombre-error" className={errorText}>
              {errors.fullName}
            </p>
          ) : null}
        </div>
      ) : null}

      <div>
        <label className={label} htmlFor="alumno-email">
          Correo electrónico <span aria-hidden="true">*</span>
        </label>
        <input
          id="alumno-email"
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
          aria-describedby={errors.email ? "alumno-email-error" : undefined}
        />
        {errors.email ? (
          <p id="alumno-email-error" className={errorText}>
            {errors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label className={label} htmlFor="alumno-password">
          Contraseña <span aria-hidden="true">*</span>
        </label>
        <input
          id="alumno-password"
          name="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          required
          minLength={isRegister ? 8 : undefined}
          className={`${input} mt-1.5`}
          value={values.password}
          onChange={(event) =>
            setValues((current) => ({ ...current, password: event.target.value }))
          }
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? "alumno-password-error" : isRegister ? "alumno-password-hint" : undefined
          }
        />
        {isRegister ? (
          <p id="alumno-password-hint" className="mt-1.5 text-xs text-ink-600">
            Mínimo 8 caracteres, con al menos una letra y un número.
          </p>
        ) : null}
        {errors.password ? (
          <p id="alumno-password-error" className={errorText}>
            {errors.password}
          </p>
        ) : null}
      </div>

      {isRegister ? (
        <>
          <div>
            <label className={label} htmlFor="alumno-municipio">
              Municipio <span aria-hidden="true">*</span>
            </label>
            <select
              id="alumno-municipio"
              name="municipality"
              required
              className={`${input} mt-1.5`}
              value={values.municipality}
              onChange={(event) =>
                setValues((current) => ({ ...current, municipality: event.target.value }))
              }
              aria-invalid={Boolean(errors.municipality)}
              aria-describedby={errors.municipality ? "alumno-municipio-error" : undefined}
            >
              <option value="">Selecciona tu municipio</option>
              {MUNICIPIOS_ALUMNO.map((municipio) => (
                <option key={municipio} value={municipio}>
                  {municipio}
                </option>
              ))}
            </select>
            {errors.municipality ? (
              <p id="alumno-municipio-error" className={errorText}>
                {errors.municipality}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="alumno-perfil">
                Perfil <span aria-hidden="true">*</span>
              </label>
              <select
                id="alumno-perfil"
                name="profile"
                required
                className={`${input} mt-1.5`}
                value={values.profile}
                onChange={(event) =>
                  setValues((current) => ({ ...current, profile: event.target.value }))
                }
                aria-invalid={Boolean(errors.profile)}
                aria-describedby={errors.profile ? "alumno-perfil-error" : undefined}
              >
                <option value="">Selecciona tu perfil</option>
                {PERFILES_ALUMNO.map((perfil) => (
                  <option key={perfil} value={perfil}>
                    {perfil}
                  </option>
                ))}
              </select>
              {errors.profile ? (
                <p id="alumno-perfil-error" className={errorText}>
                  {errors.profile}
                </p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="alumno-nivel">
                Nivel <span aria-hidden="true">*</span>
              </label>
              <select
                id="alumno-nivel"
                name="level"
                required
                className={`${input} mt-1.5`}
                value={values.level}
                onChange={(event) =>
                  setValues((current) => ({ ...current, level: event.target.value }))
                }
                aria-invalid={Boolean(errors.level)}
                aria-describedby={errors.level ? "alumno-nivel-error" : undefined}
              >
                <option value="">Selecciona tu nivel</option>
                {NIVELES_ALUMNO.map((nivel) => (
                  <option key={nivel} value={nivel}>
                    {nivel}
                  </option>
                ))}
              </select>
              {errors.level ? (
                <p id="alumno-nivel-error" className={errorText}>
                  {errors.level}
                </p>
              ) : null}
            </div>
          </div>

          <fieldset aria-describedby={errors.areas ? "alumno-areas-error" : undefined}>
            <legend className={label}>
              Áreas de interés <span aria-hidden="true">*</span>
            </legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {AREAS_INTERES.map((area) => (
                <label
                  key={area}
                  className="flex min-h-11 items-center gap-2.5 rounded-xl border border-surface-300 bg-white px-3.5 py-2.5 text-sm text-ink-800"
                  htmlFor={`area-${area}`}
                >
                  <input
                    id={`area-${area}`}
                    type="checkbox"
                    checked={values.areas.includes(area)}
                    onChange={() => toggleArea(area)}
                    className="size-4 shrink-0 accent-accent-600"
                  />
                  <span>{area}</span>
                </label>
              ))}
            </div>
            {errors.areas ? (
              <p id="alumno-areas-error" className={errorText}>
                {errors.areas}
              </p>
            ) : null}
          </fieldset>

          <div className="sr-only" aria-hidden="true">
            <label htmlFor="alumno-website">No rellenar</label>
            <input
              id="alumno-website"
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
            <label className="flex items-start gap-2.5 text-sm text-ink-700" htmlFor="alumno-rgpd">
              <input
                id="alumno-rgpd"
                name="rgpd"
                type="checkbox"
                checked={values.rgpd}
                onChange={(event) =>
                  setValues((current) => ({ ...current, rgpd: event.target.checked }))
                }
                aria-invalid={Boolean(errors.rgpd)}
                aria-describedby={errors.rgpd ? "alumno-rgpd-error" : undefined}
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
                y el tratamiento de mis datos para crear mi cuenta y aparecer en Webycia OS.
              </span>
            </label>
            {errors.rgpd ? (
              <p id="alumno-rgpd-error" className={errorText}>
                {errors.rgpd}
              </p>
            ) : null}
          </div>
        </>
      ) : (
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="alumno-website">No rellenar</label>
          <input
            id="alumno-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(event) =>
              setValues((current) => ({ ...current, website: event.target.value }))
            }
          />
        </div>
      )}

      {message || errors._ ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {message || errors._}
        </p>
      ) : null}

      <button type="submit" className={`${btnPrimary} w-full`} disabled={status === "sending"}>
        {status === "sending"
          ? isRegister
            ? "Creando tu cuenta…"
            : "Entrando…"
          : isRegister
            ? "Crear mi cuenta gratis"
            : "Entrar a Mi Campus"}
      </button>

      <p className="text-center text-sm text-ink-700">
        {isRegister ? (
          <>
            ¿Ya tienes cuenta?{" "}
            <Link href="/entrar" className="font-semibold text-accent-700 underline underline-offset-2">
              Entrar
            </Link>
          </>
        ) : (
          <>
            ¿Aún no tienes cuenta?{" "}
            <Link href="/unirme" className="font-semibold text-accent-700 underline underline-offset-2">
              Únete gratis
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
