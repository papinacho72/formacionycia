"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { Icon, type IconName } from "@/components/icons";
import { Modal } from "@/components/Modal";
import { formatFecha } from "@/lib/format";
import {
  badgeCobalt,
  badgeAccent,
  btnPrimary,
  btnSecondary,
  btnSmall,
  card,
  errorText,
  input,
  label,
} from "@/lib/styles";
import type { CategoriaForo, HiloForo } from "@/lib/types";

const ICONOS: Record<string, IconName> = {
  hand: "hand",
  code: "code",
  briefcase: "briefcase",
  mountain: "mountain",
};

const initialHilo = {
  categoriaId: "",
  titulo: "",
  autor: "",
  contenido: "",
  privacidad: false,
  website: "",
};

const initialRespuesta = { autor: "", contenido: "", privacidad: false, website: "" };

export function ComunidadBoard({
  hilosIniciales,
  categorias,
}: {
  hilosIniciales: HiloForo[];
  categorias: CategoriaForo[];
}) {
  const [hilos, setHilos] = useState<HiloForo[]>(hilosIniciales);
  const [categoria, setCategoria] = useState<string>("todas");
  const [abierto, setAbierto] = useState<string | null>(null);
  const [nuevoAbierto, setNuevoAbierto] = useState(false);
  const [form, setForm] = useState(initialHilo);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [respuesta, setRespuesta] = useState(initialRespuesta);
  const [errorRespuesta, setErrorRespuesta] = useState<Record<string, string>>({});
  const [enviandoRespuesta, setEnviandoRespuesta] = useState(false);
  const [avisoRespuesta, setAvisoRespuesta] = useState("");

  useEffect(() => {
    let activo = true;
    fetch("/api/comunidad/hilos", { headers: { Accept: "application/json" } })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { ok?: boolean; hilos?: HiloForo[] } | null) => {
        if (activo && data?.ok && Array.isArray(data.hilos)) {
          setHilos(data.hilos);
        }
      })
      .catch(() => {
        // Keep the server-rendered seed; the board still works offline.
      });
    return () => {
      activo = false;
    };
  }, []);

  const visibles = useMemo(() => {
    const filtered =
      categoria === "todas"
        ? hilos
        : hilos.filter((hilo) => hilo.categoriaId === categoria);
    return [...filtered].sort((a, b) => {
      if (Boolean(b.fijado) !== Boolean(a.fijado)) {
        return Number(Boolean(b.fijado)) - Number(Boolean(a.fijado));
      }
      return b.fecha.localeCompare(a.fecha);
    });
  }, [hilos, categoria]);

  const totalRespuestas = hilos.reduce((total, hilo) => total + hilo.respuestas.length, 0);

  function abrirNuevo(prefillCategoria?: string) {
    setForm({ ...initialHilo, categoriaId: prefillCategoria ?? "" });
    setErrores({});
    setAviso("");
    setNuevoAbierto(true);
  }

  async function crearHilo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEnviando(true);
    setErrores({});

    try {
      const response = await fetch("/api/comunidad/hilos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as {
        ok: boolean;
        hilo?: HiloForo;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok || !data.hilo) {
        setErrores(data.errors ?? { _: "No hemos podido publicar el hilo." });
        setAviso(
          response.status === 429
            ? "Has publicado varios hilos seguidos. Espera unos minutos."
            : "",
        );
        return;
      }

      setHilos((current) => [data.hilo!, ...current]);
      setCategoria("todas");
      setAbierto(data.hilo.id);
      setNuevoAbierto(false);
      setForm(initialHilo);
    } catch {
      setAviso("Fallo de conexión. Inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  async function enviarRespuesta(event: FormEvent<HTMLFormElement>, hiloId: string) {
    event.preventDefault();
    setEnviandoRespuesta(true);
    setErrorRespuesta({});
    setAvisoRespuesta("");

    try {
      const response = await fetch(`/api/comunidad/hilos/${hiloId}/respuestas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(respuesta),
      });
      const data = (await response.json()) as {
        ok: boolean;
        respuesta?: HiloForo["respuestas"][number];
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok || !data.respuesta) {
        setErrorRespuesta(data.errors ?? { _: "No hemos podido publicar la respuesta." });
        setAvisoRespuesta(
          response.status === 429 ? "Demasiadas respuestas seguidas. Espera un minuto." : "",
        );
        return;
      }

      const nueva = data.respuesta;
      setHilos((current) =>
        current.map((hilo) =>
          hilo.id === hiloId
            ? { ...hilo, respuestas: [...hilo.respuestas, nueva] }
            : hilo,
        ),
      );
      setRespuesta(initialRespuesta);
    } catch {
      setAvisoRespuesta("Fallo de conexión. Inténtalo de nuevo.");
    } finally {
      setEnviandoRespuesta(false);
    }
  }

  return (
    <div className="shell py-10 sm:py-14">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categorias.map((cat) => {
          const count = hilos.filter((hilo) => hilo.categoriaId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoria(cat.id)}
              aria-pressed={categoria === cat.id}
              className={`${card} card-hover flex h-full flex-col p-5 text-left ${
                categoria === cat.id ? "border-accent-400 ring-2 ring-accent-200" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-accent-50 text-accent-700 ring-1 ring-accent-200">
                  <Icon name={ICONOS[cat.icono] ?? "chat"} className="size-5" />
                </span>
                <span className="text-xs font-semibold text-ink-500">
                  {count} {count === 1 ? "hilo" : "hilos"}
                </span>
              </div>
              <span className="mt-3 font-display text-base font-semibold text-ink-900">
                {cat.nombre}
              </span>
              <span className="mt-1 text-xs leading-relaxed text-ink-600">{cat.descripcion}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col gap-3 border-b border-surface-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoria("todas")}
            aria-pressed={categoria === "todas"}
            className={`min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              categoria === "todas"
                ? "border-ink-900 bg-ink-900 text-white"
                : "border-surface-300 bg-white text-ink-700 hover:border-accent-400"
            }`}
          >
            Todas
          </button>
          {categorias.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoria(cat.id)}
              aria-pressed={categoria === cat.id}
              className={`min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                categoria === cat.id
                  ? "border-ink-900 bg-ink-900 text-white"
                  : "border-surface-300 bg-white text-ink-700 hover:border-accent-400"
              }`}
            >
              {cat.nombre}
            </button>
          ))}
        </div>
        <button type="button" className={btnPrimary} onClick={() => abrirNuevo()}>
          Abrir un hilo nuevo
          <Icon name="arrow" className="size-4" />
        </button>
      </div>

      <p className="mt-3 text-xs text-ink-600" aria-live="polite">
        {visibles.length} {visibles.length === 1 ? "hilo visible" : "hilos visibles"} ·{" "}
        {totalRespuestas} respuestas en la comunidad
      </p>

      <ul className="mt-5 space-y-3">
        {visibles.map((hilo) => {
          const abiertoAhora = abierto === hilo.id;
          const cat = categorias.find((item) => item.id === hilo.categoriaId);
          return (
            <li key={hilo.id}>
              <article className={`${card} overflow-hidden`}>
                <h3>
                  <button
                    type="button"
                    onClick={() => setAbierto(abiertoAhora ? null : hilo.id)}
                    aria-expanded={abiertoAhora}
                    aria-controls={`hilo-cuerpo-${hilo.id}`}
                    className="flex w-full flex-col gap-2 p-5 text-left transition-colors hover:bg-accent-50/40 sm:p-6"
                  >
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={badgeAccent}>{cat?.nombre ?? "General"}</span>
                      {hilo.fijado ? <span className={badgeCobalt}>Fijado</span> : null}
                      <span className="text-xs text-ink-500">
                        {hilo.vistas} vistas · {hilo.respuestas.length} respuestas
                      </span>
                    </span>
                    <span className="font-display text-lg font-semibold leading-snug text-ink-900">
                      {hilo.titulo}
                    </span>
                    <span className="text-xs text-ink-600">
                      {hilo.autor} · {hilo.rol} · {formatFecha(hilo.fecha)}
                    </span>
                  </button>
                </h3>

                <div
                  id={`hilo-cuerpo-${hilo.id}`}
                  hidden={!abiertoAhora}
                  className="border-t border-surface-100 bg-surface-50/60 p-5 sm:p-6"
                >
                  <p className="whitespace-pre-line text-sm leading-relaxed text-ink-800">
                    {hilo.contenido}
                  </p>

                  <section aria-label={`Respuestas al hilo ${hilo.titulo}`} className="mt-5">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-600">
                      {hilo.respuestas.length}{" "}
                      {hilo.respuestas.length === 1 ? "respuesta" : "respuestas"}
                    </h4>
                    {hilo.respuestas.length === 0 ? (
                      <p className="mt-2 text-sm text-ink-600">
                        Todavía nadie ha respondido. Puedes ser la primera persona.
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-3">
                        {hilo.respuestas.map((reply) => (
                          <li key={reply.id} className="rounded-xl border border-surface-200 bg-white p-4">
                            <p className="text-xs font-semibold text-ink-800">
                              {reply.autor}{" "}
                              <span className="font-normal text-ink-500">
                                · {reply.rol} · {formatFecha(reply.fecha)}
                              </span>
                            </p>
                            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                              {reply.contenido}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section aria-label="Responder al hilo" className="mt-5 rounded-xl border border-surface-200 bg-white p-4">
                    <h4 className="text-sm font-semibold text-ink-900">Responder</h4>
                    <form
                      onSubmit={(event) => enviarRespuesta(event, hilo.id)}
                      noValidate
                      className="mt-3 space-y-3"
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="text-xs font-semibold text-ink-700" htmlFor={`resp-autor-${hilo.id}`}>
                            Tu nombre o alias
                          </label>
                          <input
                            id={`resp-autor-${hilo.id}`}
                            className={`${input} mt-1`}
                            value={respuesta.autor}
                            onChange={(event) =>
                              setRespuesta((current) => ({ ...current, autor: event.target.value }))
                            }
                            autoComplete="nickname"
                            required
                            aria-invalid={Boolean(errorRespuesta.autor)}
                          />
                          {errorRespuesta.autor ? (
                            <p className={errorText}>{errorRespuesta.autor}</p>
                          ) : null}
                        </div>
                        <div className="flex items-end">
                          <label className="flex items-start gap-2 text-xs text-ink-600" htmlFor={`resp-priv-${hilo.id}`}>
                            <input
                              id={`resp-priv-${hilo.id}`}
                              type="checkbox"
                              checked={respuesta.privacidad}
                              onChange={(event) =>
                                setRespuesta((current) => ({
                                  ...current,
                                  privacidad: event.target.checked,
                                }))
                              }
                              className="mt-0.5 size-4 shrink-0 accent-accent-600"
                              required
                            />
                            <span>Acepto las normas de la comunidad.</span>
                          </label>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-ink-700" htmlFor={`resp-texto-${hilo.id}`}>
                          Respuesta
                        </label>
                        <textarea
                          id={`resp-texto-${hilo.id}`}
                          rows={3}
                          className={`${input} mt-1 resize-y`}
                          value={respuesta.contenido}
                          onChange={(event) =>
                            setRespuesta((current) => ({
                              ...current,
                              contenido: event.target.value,
                            }))
                          }
                          required
                          aria-invalid={Boolean(errorRespuesta.contenido)}
                        />
                        {errorRespuesta.contenido ? (
                          <p className={errorText}>{errorRespuesta.contenido}</p>
                        ) : null}
                      </div>
                      {avisoRespuesta ? (
                        <p role="alert" className="text-xs font-semibold text-red-700">
                          {avisoRespuesta}
                        </p>
                      ) : null}
                      <button type="submit" className={btnSmall} disabled={enviandoRespuesta}>
                        {enviandoRespuesta ? "Publicando…" : "Publicar respuesta"}
                      </button>
                    </form>
                  </section>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {visibles.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-surface-300 bg-white p-8 text-center">
          <p className="font-display text-lg font-semibold text-ink-900">
            Esta categoría todavía está vacía
          </p>
          <p className="mt-1 text-sm text-ink-700">Abre el primer hilo y estrena la conversación.</p>
          <button
            type="button"
            className={`${btnSecondary} mt-4`}
            onClick={() => abrirNuevo(categoria === "todas" ? undefined : categoria)}
          >
            Abrir el primer hilo
          </button>
        </div>
      ) : null}

      <section
        id="unirse"
        aria-labelledby="unirse-titulo"
        className="mt-14 scroll-mt-28 overflow-hidden rounded-3xl bg-ink-900 p-7 text-white sm:p-10"
      >
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-accent-200">
              Unirme gratis
            </p>
            <h2 id="unirse-titulo" className="mt-3 font-display text-2xl font-semibold sm:text-3xl">
              Crea tu cuenta y entra a Mi Campus. La conversación empieza después.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              El alta es gratuita y real: tu cuenta guarda las rutas, los eventos a los que te
              apuntas, tus candidaturas y tus diplomas verificables. Después, preséntate en el
              tablón y responde a alguien que esté empezando como tú.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/unirme"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-400 px-5 py-2.5 text-sm font-semibold text-ink-950 hover:bg-accent-300"
              >
                Crear mi cuenta gratis
                <Icon name="arrow" className="size-4" />
              </Link>
              <button
                type="button"
                onClick={() => abrirNuevo("presentaciones")}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Presentarme en la comunidad
              </button>
              <a
                href="/eventos"
                className="inline-flex min-h-11 items-center rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Ir a un meetup
              </a>
            </div>
          </div>
          <ul className="space-y-3 text-sm text-slate-300">
            {[
              "Pregunta con contexto: qué probaste, qué error ves y qué esperabas.",
              "Crítica honesta y respetuosa. Sin humo ni «esto es una tontería».",
              "Nada de ventas, reclutamiento masivo ni datos personales de terceros.",
            ].map((norma) => (
              <li key={norma} className="flex gap-2.5">
                <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-300" />
                <span>{norma}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Modal open={nuevoAbierto} onClose={() => setNuevoAbierto(false)} labelledBy="nuevo-hilo-titulo" size="md">
        <div className="max-h-[88dvh] overflow-y-auto rounded-t-3xl p-6 sm:rounded-3xl sm:p-8">
          <h2 id="nuevo-hilo-titulo" className="pr-10 font-display text-2xl font-semibold text-ink-900">
            Abrir un hilo nuevo
          </h2>
          <p className="mt-1 text-sm text-ink-700">
            Cuanto más contexto des, mejor respuesta recibirás.
          </p>

          <form onSubmit={crearHilo} noValidate className="mt-5 space-y-4">
            <div>
              <label className={label} htmlFor="hilo-categoria">
                Categoría <span aria-hidden="true">*</span>
              </label>
              <select
                id="hilo-categoria"
                className={`${input} mt-1.5`}
                value={form.categoriaId}
                onChange={(event) =>
                  setForm((current) => ({ ...current, categoriaId: event.target.value }))
                }
                required
                aria-invalid={Boolean(errores.categoriaId)}
              >
                <option value="">Selecciona una categoría</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
              {errores.categoriaId ? <p className={errorText}>{errores.categoriaId}</p> : null}
            </div>

            <div>
              <label className={label} htmlFor="hilo-titulo">
                Título <span aria-hidden="true">*</span>
              </label>
              <input
                id="hilo-titulo"
                className={`${input} mt-1.5`}
                value={form.titulo}
                onChange={(event) =>
                  setForm((current) => ({ ...current, titulo: event.target.value }))
                }
                required
                aria-invalid={Boolean(errores.titulo)}
              />
              {errores.titulo ? <p className={errorText}>{errores.titulo}</p> : null}
            </div>

            <div>
              <label className={label} htmlFor="hilo-autor">
                Tu nombre o alias <span aria-hidden="true">*</span>
              </label>
              <input
                id="hilo-autor"
                className={`${input} mt-1.5`}
                value={form.autor}
                onChange={(event) =>
                  setForm((current) => ({ ...current, autor: event.target.value }))
                }
                autoComplete="nickname"
                required
                aria-invalid={Boolean(errores.autor)}
              />
              {errores.autor ? <p className={errorText}>{errores.autor}</p> : null}
            </div>

            <div>
              <label className={label} htmlFor="hilo-contenido">
                Mensaje <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="hilo-contenido"
                rows={5}
                className={`${input} mt-1.5 resize-y`}
                value={form.contenido}
                onChange={(event) =>
                  setForm((current) => ({ ...current, contenido: event.target.value }))
                }
                required
                aria-invalid={Boolean(errores.contenido)}
              />
              {errores.contenido ? <p className={errorText}>{errores.contenido}</p> : null}
            </div>

            <div className="sr-only" aria-hidden="true">
              <label htmlFor="hilo-website">No rellenar</label>
              <input
                id="hilo-website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(event) =>
                  setForm((current) => ({ ...current, website: event.target.value }))
                }
              />
            </div>

            <label className="flex items-start gap-2.5 text-sm text-ink-700" htmlFor="hilo-privacidad">
              <input
                id="hilo-privacidad"
                type="checkbox"
                checked={form.privacidad}
                onChange={(event) =>
                  setForm((current) => ({ ...current, privacidad: event.target.checked }))
                }
                className="mt-0.5 size-4 shrink-0 accent-accent-600"
                required
              />
              <span>
                Acepto las normas de la comunidad y la{" "}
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
            {errores.privacidad ? <p className={errorText}>{errores.privacidad}</p> : null}

            {aviso ? (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                {aviso}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <button type="submit" className={btnPrimary} disabled={enviando}>
                {enviando ? "Publicando…" : "Publicar hilo"}
              </button>
              <button
                type="button"
                className={btnSecondary}
                onClick={() => setNuevoAbierto(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
