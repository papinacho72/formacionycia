import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs, PageHero } from "@/components/sections";
import { getRutaBySlug, getRutas } from "@/lib/data/queries";
import { RUTAS } from "@/lib/data/rutas";
import {
  buildBreadcrumbJsonLd,
  buildCourseJsonLd,
  buildJsonLdGraph,
  buildPageSocial,
} from "@/lib/seo";
import { btnPrimary, btnSecondary, card } from "@/lib/styles";

const ACCENT_BG = {
  accent: "bg-accent-50 text-accent-700 ring-accent-200",
  cobalt: "bg-cobalt-100 text-cobalt-700 ring-cobalt-200",
  slate: "bg-ink-50 text-ink-700 ring-ink-100",
  ink: "bg-ink-900 text-white ring-ink-800",
} as const;

export const revalidate = 60;

export function generateStaticParams() {
  return RUTAS.map((ruta) => ({ slug: ruta.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ruta = await getRutaBySlug(slug);
  if (!ruta) {
    return { title: "Ruta no encontrada" };
  }

  return {
    title: ruta.titulo,
    description: ruta.resumen,
    alternates: { canonical: `/rutas-ia/${ruta.slug}` },
    ...buildPageSocial(
      `/rutas-ia/${ruta.slug}`,
      `${ruta.titulo} · Formación&cia`,
      ruta.resumen,
    ),
  };
}

export default async function RutaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const rutas = await getRutas();
  const ruta = rutas.find((item) => item.slug === slug);
  if (!ruta) notFound();

  const relacionadas = rutas.filter((item) => item.slug !== ruta.slug);

  return (
    <>
      <JsonLd
        data={buildJsonLdGraph([
          buildBreadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Rutas IA", path: "/rutas-ia" },
            { name: ruta.titulo, path: `/rutas-ia/${ruta.slug}` },
          ]),
          buildCourseJsonLd(ruta),
        ])}
      />

      <Breadcrumbs
        items={[
          { name: "Rutas IA", path: "/rutas-ia" },
          { name: ruta.titulo },
        ]}
      />

      <PageHero
        eyebrow={`Pilar 3 · ${ruta.area}`}
        title={ruta.titulo}
        description={ruta.resumen}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-300">
          <span className="rounded-full border border-white/20 px-3 py-1.5">{ruta.nivel}</span>
          <span className="rounded-full border border-white/20 px-3 py-1.5">
            {ruta.duracion}
          </span>
          <span className="rounded-full border border-white/20 px-3 py-1.5">
            {ruta.modulos.length} módulos
          </span>
          <span className="rounded-full border border-white/20 px-3 py-1.5">
            Guía gratuita
          </span>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={`/rutas-ia/${ruta.slug}/guia`}
            download={`guia-${ruta.slug}.txt`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-400 px-5 py-2.5 text-sm font-semibold text-ink-950 hover:bg-accent-300"
          >
            Descargar la guía
            <Icon name="arrow" className="size-4" />
          </a>
          <a
            href="#modulos"
            className="inline-flex min-h-11 items-center rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            Ver los módulos
          </a>
        </div>
      </PageHero>

      <div className="shell grid gap-10 py-12 lg:grid-cols-[1fr_20rem] lg:py-16">
        <div>
          <section aria-labelledby="presentacion">
            <h2 id="presentacion" className="font-display text-2xl font-semibold text-ink-900">
              Para quién es esta ruta
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-700">{ruta.descripcion}</p>
            <p className="mt-3 rounded-xl border border-surface-200 bg-white p-4 text-sm text-ink-700">
              <span className="font-semibold text-ink-900">Requisitos: </span>
              {ruta.requisitos}
            </p>
          </section>

          <section aria-labelledby="resultados" className="mt-10">
            <h2 id="resultados" className="font-display text-2xl font-semibold text-ink-900">
              Qué vas a saber hacer
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {ruta.resultados.map((resultado) => (
                <li
                  key={resultado}
                  className="flex gap-2.5 rounded-xl border border-surface-200 bg-white p-4 text-sm text-ink-700"
                >
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                  <span>{resultado}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="modulos-titulo" id="modulos" className="mt-12 scroll-mt-28">
            <h2 id="modulos-titulo" className="font-display text-2xl font-semibold text-ink-900">
              Módulos y entregables
            </h2>
            <p className="mt-2 text-sm text-ink-700">
              Cada módulo termina en algo que puedes publicar. Sin entregable, no hay avance.
            </p>
            <ol className="mt-6 space-y-4">
              {ruta.modulos.map((modulo, index) => (
                <li key={modulo.titulo} className={`${card} p-5 sm:p-6`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ring-1 ${ACCENT_BG[ruta.accent]}`}>
                      Módulo {index + 1}
                    </span>
                    <span className="text-xs font-medium text-ink-600">{modulo.duracion}</span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-ink-900">
                    {modulo.titulo}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-700">{modulo.descripcion}</p>
                  <p className="mt-3 flex items-start gap-2 text-sm font-medium text-accent-800">
                    <Icon name="book" className="mt-0.5 size-4 shrink-0" />
                    <span>
                      <span className="font-semibold">Entregable:</span> {modulo.entregable}
                    </span>
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="proyecto-final" className="mt-10">
            <div className="relative overflow-hidden rounded-2xl bg-ink-900 p-6 text-white sm:p-8">
              <div aria-hidden="true" className="absolute inset-0 hero-grid opacity-70" />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-200">
                  Proyecto final
                </p>
                <h2 id="proyecto-final" className="mt-2 font-display text-2xl font-semibold">
                  Lo que te llevas para enseñar
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                  {ruta.proyectoFinal}
                </p>
                <p className="mt-4 text-xs text-slate-400">
                  Al terminarlo puedes pedir revisión en el foro y presentarlo en la feria de
                  talento.
                </p>
              </div>
            </div>
          </section>

          <section aria-labelledby="herramientas" className="mt-10">
            <h2 id="herramientas" className="font-display text-2xl font-semibold text-ink-900">
              Herramientas que usarás
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {ruta.herramientaClave.map((herramienta) => (
                <li
                  key={herramienta}
                  className="rounded-full border border-surface-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-700"
                >
                  {herramienta}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className={`${card} p-5`}>
            <h2 className="font-display text-base font-semibold text-ink-900">Resumen</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">Área</dt>
                <dd className="mt-0.5 text-ink-800">{ruta.area}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">Nivel</dt>
                <dd className="mt-0.5 text-ink-800">{ruta.nivel}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                  Duración
                </dt>
                <dd className="mt-0.5 text-ink-800">{ruta.duracion}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                  Coste
                </dt>
                <dd className="mt-0.5 font-semibold text-accent-800">Gratis</dd>
              </div>
            </dl>
            <a
              href={`/rutas-ia/${ruta.slug}/guia`}
              download={`guia-${ruta.slug}.txt`}
              className={`${btnPrimary} mt-4 w-full`}
            >
              Descargar guía
            </a>
          </div>

          <div className="rounded-2xl border border-surface-200 bg-surface-50 p-5">
            <h2 className="font-display text-base font-semibold text-ink-900">
              Cómo estudiarla
            </h2>
            <ol className="mt-3 space-y-2 text-sm text-ink-700">
              <li>1. Dos sesiones fijas de 90 minutos por semana.</li>
              <li>2. Un entregable publicado por módulo.</li>
              <li>3. Revisión en el foro antes de continuar.</li>
              <li>4. Proyecto final presentado en la comunidad.</li>
            </ol>
            <Link href="/comunidad#unirse" className={`${btnSecondary} mt-4 w-full`}>
              Pedir revisión
            </Link>
          </div>

          <div className="rounded-2xl border border-surface-200 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-ink-900">
              Otras rutas
            </h2>
            <ul className="mt-3 space-y-3">
              {relacionadas.map((otra) => (
                <li key={otra.slug}>
                  <Link
                    href={`/rutas-ia/${otra.slug}`}
                    className="text-sm font-medium text-ink-800 hover:text-accent-700"
                  >
                    {otra.titulo}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <section className="border-t border-surface-200 bg-white">
        <div className="shell flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${ACCENT_BG[ruta.accent]}`}>
              {ruta.area}
            </span>
            <p className="text-sm text-ink-700">
              Guía completa en texto, sin registro y lista para imprimir.
            </p>
          </div>
          <a
            href={`/rutas-ia/${ruta.slug}/guia`}
            download={`guia-${ruta.slug}.txt`}
            className={btnSecondary}
          >
            Descargar guía
          </a>
        </div>
      </section>
    </>
  );
}
