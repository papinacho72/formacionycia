"use client";

import { useMemo, useState, type FormEvent } from "react";

import { Icon } from "@/components/icons";
import { Modal } from "@/components/Modal";
import { formatFecha, formatMes } from "@/lib/format";
import { navigateHash, useHash } from "@/lib/hash-store";
import { MUNICIPIOS } from "@/lib/site";
import {
  badgeCobalt,
  badgeAccent,
  badgeSlate,
  btnPrimary,
  btnSmall,
  card,
  errorText,
  input,
  label,
} from "@/lib/styles";
import type { Evento } from "@/lib/types";

type FormatoFiltro = "Todos" | "Presencial" | "Online" | "Híbrido";
const FORMATOS: FormatoFiltro[] = ["Todos", "Presencial", "Online", "Híbrido"];

const initialForm = {
  nombre: "",
  email: "",
  municipio: "",
  privacidad: false,
  website: "",
};

export function EventosAgenda({
  eventos,
  studentName = null,
}: {
  eventos: Evento[];
  studentName?: string | null;
}) {
  const [formato, setFormato] = useState<FormatoFiltro>("Todos");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const hash = useHash();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const ordenados = useMemo(
    () => [...eventos].sort((a, b) => a.fecha.localeCompare(b.fecha)),
    [eventos],
  );

  const filtrados = useMemo(
    () => ordenados.filter((evento) => formato === "Todos" || evento.formato === formato),
    [ordenados, formato],
  );

  const grupos = useMemo(() => {
    const map = new Map<string, Evento[]>();
    for (const evento of filtrados) {
      const key = `${evento.fecha.slice(0, 4)}-${evento.fecha.slice(5, 7)}`;
      const list = map.get(key) ?? [];
      list.push(evento);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [filtrados]);

  const selected =
    eventos.find((evento) => evento.id === (selectedId ?? hash)) ?? null;

  function openEvento(id: string) {
    setSelectedId(id);
    setForm(initialForm);
    setErrors({});
    setStatus("idle");
    setMessage("");
    navigateHash(id);
  }

  function closeEvento() {
    setSelectedId(null);
    navigateHash("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    setStatus("sending");
    setErrors({});

    try {
      const response = await fetch("/api/inscripciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventoId: selected.id,
          nombre: form.nombre,
          email: form.email,
          municipio: form.municipio,
          privacidad: form.privacidad,
          website: form.website,
        }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { _: "No hemos podido completar la inscripción." });
        setStatus("error");
        setMessage(
          response.status === 429
            ? "Demasiadas inscripciones seguidas. Espera un minuto."
            : "",
        );
        return;
      }

      setStatus("success");
      setMessage(data.message ?? "Inscripción confirmada.");
      setForm(initialForm);
    } catch {
      setStatus("error");
      setMessage("Fallo de conexión. Inténtalo de nuevo en unos segundos.");
    }
  }

  async function onOneClick() {
    if (!selected) return;
    setStatus("sending");
    setErrors({});
    setMessage("");

    try {
      const response = await fetch("/api/alumnos/eventos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventoId: selected.id }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { _: "No hemos podido completar la inscripción." });
        setStatus("error");
        setMessage(
          response.status === 429
            ? "Demasiadas inscripciones seguidas. Espera un minuto."
            : "",
        );
        return;
      }

      setStatus("success");
      setMessage(data.message ?? "Inscripción confirmada.");
    } catch {
      setStatus("error");
      setMessage("Fallo de conexión. Inténtalo de nuevo en unos segundos.");
    }
  }

  return (
    <div className="shell py-10 sm:py-14">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-600">
            Filtrar por formato
          </p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Filtrar eventos por formato">
            {FORMATOS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={formato === option}
                onClick={() => setFormato(option)}
                className={`min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  formato === option
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-surface-300 bg-white text-ink-700 hover:border-accent-400 hover:text-accent-700"
                }`}
              >
                {option === "Todos" ? "Todos los formatos" : option}
              </button>
            ))}
          </div>
        </div>
        <p aria-live="polite" className="text-sm text-ink-700">
          <span className="font-semibold text-ink-900">{filtrados.length}</span>{" "}
          {filtrados.length === 1 ? "encuentro" : "encuentros"} en la agenda
        </p>
      </div>

      {filtrados.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-surface-300 bg-white p-10 text-center">
          <p className="font-display text-xl font-semibold text-ink-900">
            Aún no hay encuentros de este formato
          </p>
          <p className="mt-2 text-sm text-ink-700">
            Prueba con «Todos los formatos» o escríbenos para proponer uno.
          </p>
          <button type="button" className={`${btnSmall} mt-4`} onClick={() => setFormato("Todos")}>
            Ver todos los formatos
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {grupos.map(([key, lista]) => (
            <section key={key} aria-labelledby={`mes-${key}`}>
              <h2
                id={`mes-${key}`}
                className="flex items-center gap-3 font-display text-xl font-semibold text-ink-900"
              >
                {formatMes(lista[0]!.fecha)} {lista[0]!.fecha.slice(0, 4)}
                <span className="h-px flex-1 bg-surface-200" aria-hidden="true" />
              </h2>
              <ul className="mt-4 space-y-4">
                {lista.map((evento, index) => (
                  <li key={evento.id} id={evento.id} className="scroll-mt-28">
                    <article
                      className={`${card} flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6`}
                    >
                      <div className="flex w-full items-center gap-3 sm:w-20 sm:flex-col sm:gap-1">
                        <span className="font-display text-3xl font-semibold leading-none text-ink-900">
                          {evento.fecha.slice(8, 10)}
                        </span>
                        <span className="text-xs font-semibold uppercase tracking-widest text-accent-700">
                          {formatMes(evento.fecha).slice(0, 3)}
                        </span>
                        <span className="text-xs text-ink-600">{evento.hora} h</span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={badgeSlate}>{evento.tipo}</span>
                          <span className={badgeAccent}>{evento.formato}</span>
                          {key === grupos[0]?.[0] && index === 0 ? (
                            <span className={badgeCobalt}>Próximo</span>
                          ) : null}
                        </div>
                        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink-900">
                          {evento.titulo}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-700">
                          {evento.descripcion}
                        </p>
                        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-600">
                          <span className="inline-flex items-center gap-1.5">
                            <Icon name="pin" className="size-3.5 text-accent-600" />
                            {evento.lugar}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Icon name="users" className="size-3.5 text-accent-600" />
                            {evento.plazasLibres} de {evento.plazas} plazas
                          </span>
                        </p>
                      </div>

                      <div className="shrink-0 sm:text-right">
                        <button
                          type="button"
                          onClick={() => openEvento(evento.id)}
                          className={btnPrimary}
                        >
                          Inscribirme
                          <Icon name="arrow" className="size-4" />
                          <span className="sr-only"> en {evento.titulo}</span>
                        </button>
                        <p className="mt-1.5 text-xs text-ink-600">Gratis · {evento.duracion}</p>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Modal open={Boolean(selected)} onClose={closeEvento} labelledBy="evento-titulo">
        {selected ? (
          <div className="max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl">
            <div className="border-b border-surface-200 bg-surface-50 p-6 pr-16 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className={badgeSlate}>{selected.tipo}</span>
                <span className={badgeAccent}>{selected.formato}</span>
                <span className="text-xs font-medium text-ink-600">{selected.nivel}</span>
              </div>
              <h2
                id="evento-titulo"
                className="mt-3 font-display text-2xl font-semibold leading-tight text-ink-900"
              >
                {selected.titulo}
              </h2>
              <p className="mt-2 text-sm font-medium text-ink-700">
                {formatFecha(selected.fecha)} · {selected.hora} h · {selected.duracion}
              </p>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              <p className="text-sm leading-relaxed text-ink-700">{selected.descripcion}</p>

              <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-surface-200 bg-white p-4 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    Lugar
                  </dt>
                  <dd className="mt-1 text-ink-800">{selected.lugar}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    Municipio
                  </dt>
                  <dd className="mt-1 text-ink-800">{selected.municipio}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    Plazas libres
                  </dt>
                  <dd className="mt-1 text-ink-800">
                    {selected.plazasLibres} de {selected.plazas}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                    Precio
                  </dt>
                  <dd className="mt-1 font-semibold text-accent-800">{selected.precio}</dd>
                </div>
              </dl>

              <section aria-labelledby="evento-programa">
                <h3 id="evento-programa" className="font-display text-lg font-semibold text-ink-900">
                  Programa
                </h3>
                <ol className="mt-2 space-y-2 text-sm text-ink-700">
                  {selected.programa.map((item) => (
                    <li key={item} className="flex gap-2">
                      <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <section aria-labelledby="evento-ponentes">
                <h3 id="evento-ponentes" className="font-display text-lg font-semibold text-ink-900">
                  Quién lo imparte
                </h3>
                <p className="mt-1 text-sm text-ink-700">{selected.ponentes.join(" · ")}</p>
              </section>

              <section
                aria-labelledby="inscripcion-titulo"
                className="rounded-2xl border border-surface-200 bg-surface-50 p-5 sm:p-6"
              >
                <h3
                  id="inscripcion-titulo"
                  className="font-display text-lg font-semibold text-ink-900"
                >
                  Inscripción en un clic
                </h3>
                <p className="mt-1 text-sm text-ink-700">
                  {studentName
                    ? "Con tu cuenta de Mi Campus: sin formularios y guardado en Mis Eventos."
                    : "Sin cuenta. Te enviamos la confirmación y el recordatorio por correo."}
                </p>

                {status === "success" ? (
                  <div role="status" className="mt-4 rounded-xl border border-accent-200 bg-accent-50 p-4">
                    <p className="font-semibold text-accent-800">¡Plaza reservada!</p>
                    <p className="mt-1 text-sm text-accent-800">{message}</p>
                  </div>
                ) : studentName ? (
                  <div className="mt-4 space-y-4">
                    <p className="text-sm text-ink-700">
                      Sesión iniciada como <strong className="text-ink-900">{studentName}</strong>.
                      Confirmamos tu plaza con los datos de tu cuenta.
                    </p>
                    <button
                      type="button"
                      onClick={onOneClick}
                      className={btnPrimary}
                      disabled={status === "sending"}
                    >
                      {status === "sending" ? "Reservando…" : "Inscribirme en 1 clic"}
                    </button>
                    {message || errors._ ? (
                      <p
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
                      >
                        {message || errors._}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <form onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={label} htmlFor="insc-nombre">
                          Nombre <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id="insc-nombre"
                          name="nombre"
                          autoComplete="name"
                          required
                          className={`${input} mt-1.5`}
                          value={form.nombre}
                          onChange={(event) =>
                            setForm((current) => ({ ...current, nombre: event.target.value }))
                          }
                          aria-invalid={Boolean(errors.nombre)}
                          aria-describedby={errors.nombre ? "insc-nombre-error" : undefined}
                        />
                        {errors.nombre ? (
                          <p id="insc-nombre-error" className={errorText}>
                            {errors.nombre}
                          </p>
                        ) : null}
                      </div>
                      <div>
                        <label className={label} htmlFor="insc-email">
                          Correo electrónico <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id="insc-email"
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          required
                          className={`${input} mt-1.5`}
                          value={form.email}
                          onChange={(event) =>
                            setForm((current) => ({ ...current, email: event.target.value }))
                          }
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? "insc-email-error" : undefined}
                        />
                        {errors.email ? (
                          <p id="insc-email-error" className={errorText}>
                            {errors.email}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div>
                      <label className={label} htmlFor="insc-municipio">
                        Municipio <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="insc-municipio"
                        name="municipio"
                        list="municipios-sierra"
                        autoComplete="address-level2"
                        required
                        className={`${input} mt-1.5`}
                        value={form.municipio}
                        onChange={(event) =>
                          setForm((current) => ({ ...current, municipio: event.target.value }))
                        }
                        aria-invalid={Boolean(errors.municipio)}
                        aria-describedby={errors.municipio ? "insc-municipio-error" : undefined}
                      />
                      <datalist id="municipios-sierra">
                        {MUNICIPIOS.map((municipio) => (
                          <option key={municipio} value={municipio} />
                        ))}
                      </datalist>
                      {errors.municipio ? (
                        <p id="insc-municipio-error" className={errorText}>
                          {errors.municipio}
                        </p>
                      ) : null}
                    </div>

                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="insc-website">No rellenar</label>
                      <input
                        id="insc-website"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.website}
                        onChange={(event) =>
                          setForm((current) => ({ ...current, website: event.target.value }))
                        }
                      />
                    </div>

                    <div>
                      <label className="flex items-start gap-2.5 text-sm text-ink-700" htmlFor="insc-privacidad">
                        <input
                          id="insc-privacidad"
                          name="privacidad"
                          type="checkbox"
                          checked={form.privacidad}
                          onChange={(event) =>
                            setForm((current) => ({
                              ...current,
                              privacidad: event.target.checked,
                            }))
                          }
                          aria-invalid={Boolean(errors.privacidad)}
                          className="mt-0.5 size-4 shrink-0 accent-accent-600"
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
                          </a>
                          .
                        </span>
                      </label>
                      {errors.privacidad ? (
                        <p className={errorText}>{errors.privacidad}</p>
                      ) : null}
                    </div>

                    {message ? (
                      <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                        {message}
                      </p>
                    ) : null}

                    <button type="submit" className={btnPrimary} disabled={status === "sending"}>
                      {status === "sending" ? "Reservando…" : "Confirmar mi plaza gratis"}
                    </button>
                  </form>
                )}
              </section>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
