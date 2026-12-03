"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  AREAS_INTERES,
  MUNICIPIOS_ALUMNO,
  NIVELES_ALUMNO,
  PERFILES_ALUMNO,
  type PublicStudent,
} from "@/lib/student-types";
import { btnPrimary, errorText, input, label } from "@/lib/styles";

interface Props {
  student: PublicStudent;
}

export function ProfileForm({ student }: Props) {
  const router = useRouter();
  const [values, setValues] = useState({
    municipality: student.municipality,
    profile: student.profile,
    level: student.level,
    areas: student.areas,
    bio: student.bio,
    github: student.github,
    linkedin: student.linkedin,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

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
    setStatus("saving");
    setErrors({});
    setMessage("");

    try {
      const response = await fetch("/api/alumnos/perfil", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await response.json()) as {
        ok: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { _: "No hemos podido guardar tu perfil." });
        setStatus("error");
        return;
      }

      setStatus("saved");
      setMessage(data.message ?? "Perfil actualizado.");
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
          <label className={label} htmlFor="perfil-municipio">
            Municipio
          </label>
          <select
            id="perfil-municipio"
            className={`${input} mt-1.5`}
            value={values.municipality}
            onChange={(event) =>
              setValues((current) => ({ ...current, municipality: event.target.value }))
            }
            aria-invalid={Boolean(errors.municipality)}
          >
            {MUNICIPIOS_ALUMNO.map((municipio) => (
              <option key={municipio} value={municipio}>
                {municipio}
              </option>
            ))}
          </select>
          {errors.municipality ? <p className={errorText}>{errors.municipality}</p> : null}
        </div>

        <div>
          <label className={label} htmlFor="perfil-nivel">
            Nivel
          </label>
          <select
            id="perfil-nivel"
            className={`${input} mt-1.5`}
            value={values.level}
            onChange={(event) =>
              setValues((current) => ({ ...current, level: event.target.value }))
            }
            aria-invalid={Boolean(errors.level)}
          >
            {NIVELES_ALUMNO.map((nivel) => (
              <option key={nivel} value={nivel}>
                {nivel}
              </option>
            ))}
          </select>
          {errors.level ? <p className={errorText}>{errors.level}</p> : null}
        </div>
      </div>

      <div>
        <label className={label} htmlFor="perfil-perfil">
          Perfil
        </label>
        <select
          id="perfil-perfil"
          className={`${input} mt-1.5`}
          value={values.profile}
          onChange={(event) =>
            setValues((current) => ({ ...current, profile: event.target.value }))
          }
          aria-invalid={Boolean(errors.profile)}
        >
          {PERFILES_ALUMNO.map((perfil) => (
            <option key={perfil} value={perfil}>
              {perfil}
            </option>
          ))}
        </select>
        {errors.profile ? <p className={errorText}>{errors.profile}</p> : null}
      </div>

      <fieldset aria-describedby={errors.areas ? "perfil-areas-error" : undefined}>
        <legend className={label}>Áreas de interés</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {AREAS_INTERES.map((area) => (
            <label
              key={area}
              htmlFor={`perfil-area-${area}`}
              className="flex min-h-11 items-center gap-2.5 rounded-xl border border-surface-300 bg-white px-3.5 py-2.5 text-sm text-ink-800"
            >
              <input
                id={`perfil-area-${area}`}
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
          <p id="perfil-areas-error" className={errorText}>
            {errors.areas}
          </p>
        ) : null}
      </fieldset>

      <div>
        <label className={label} htmlFor="perfil-bio">
          Bio o portfolio <span className="font-normal text-ink-600">(opcional)</span>
        </label>
        <textarea
          id="perfil-bio"
          rows={3}
          maxLength={600}
          className={`${input} mt-1.5 resize-y`}
          placeholder="Dos o tres frases: de dónde vienes, qué estás aprendiendo y qué quieres construir."
          value={values.bio}
          onChange={(event) =>
            setValues((current) => ({ ...current, bio: event.target.value }))
          }
          aria-invalid={Boolean(errors.bio)}
        />
        {errors.bio ? <p className={errorText}>{errors.bio}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="perfil-github">
            GitHub <span className="font-normal text-ink-600">(opcional)</span>
          </label>
          <input
            id="perfil-github"
            type="url"
            inputMode="url"
            placeholder="https://github.com/tu-usuario"
            className={`${input} mt-1.5`}
            value={values.github}
            onChange={(event) =>
              setValues((current) => ({ ...current, github: event.target.value }))
            }
            aria-invalid={Boolean(errors.github)}
          />
          {errors.github ? <p className={errorText}>{errors.github}</p> : null}
        </div>

        <div>
          <label className={label} htmlFor="perfil-linkedin">
            LinkedIn <span className="font-normal text-ink-600">(opcional)</span>
          </label>
          <input
            id="perfil-linkedin"
            type="url"
            inputMode="url"
            placeholder="https://www.linkedin.com/in/tu-usuario"
            className={`${input} mt-1.5`}
            value={values.linkedin}
            onChange={(event) =>
              setValues((current) => ({ ...current, linkedin: event.target.value }))
            }
            aria-invalid={Boolean(errors.linkedin)}
          />
          {errors.linkedin ? <p className={errorText}>{errors.linkedin}</p> : null}
        </div>
      </div>

      <div aria-live="polite">
        {status === "saved" ? (
          <p className="rounded-xl border border-accent-200 bg-accent-50 p-3 text-sm font-semibold text-accent-800">
            {message}
          </p>
        ) : null}
        {status === "error" && (message || errors._) ? (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {message || errors._}
          </p>
        ) : null}
      </div>

      <button type="submit" className={btnPrimary} disabled={status === "saving"}>
        {status === "saving" ? "Guardando…" : "Guardar cambios"}
      </button>
    </form>
  );
}
