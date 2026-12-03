import type { Metadata } from "next";
import Link from "next/link";

import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs, CtaBand, PageHero, SectionHeading } from "@/components/sections";
import { getRutas } from "@/lib/data/queries";
import { buildBreadcrumbJsonLd, buildJsonLdGraph, buildPageSocial } from "@/lib/seo";
import { badgeAccent, badgeCobalt, badgeInk, badgeSlate, btnPrimary, btnSecondary, card } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Rutas formativas y recursos de IA aplicada",
  description:
    "Cuatro itinerarios gratuitos con rigor pedagógico: IA aplicada a negocio, desarrollo fullstack con agentes de IA, Data Science y ciberseguridad con RGPD. Guías paso a paso desde cero.",
  alternates: { canonical: "/rutas-ia" },
  ...buildPageSocial(
    "/rutas-ia",
    "Rutas formativas de IA aplicada · Formación&cia",
    "Itinerarios con módulos, entregables, proyecto final y guía descargable para empezar desde cero.",
  ),
};

const BADGES = {
  accent: badgeAccent,
  cobalt: badgeCobalt,
  slate: badgeSlate,
  ink: badgeInk,
} as const;

const METODO = [
  {
    titulo: "Elige una sola ruta",
    texto:
      "Cuatro itinerarios abiertos a la vez son cuatro itinerarios abandonados. Empieza por el que más se acerque a tu objetivo real.",
  },
  {
    titulo: "Bloquea dos sesiones semanales",
    texto:
      "90 minutos, sin móvil. La constancia vale más que un fin de semana intensivo que no vuelve a repetirse.",
  },
  {
    titulo: "Publica cada entregable",
    texto:
      "Un repositorio, un notebook o un documento. Lo que no se puede enseñar no cuenta como aprendido.",
  },
  {
    titulo: "Pide revisión en el foro",
    texto:
      "La crítica de alguien con más recorrido acorta meses de errores repetidos. Úsala antes del proyecto final.",
  },
];

export const revalidate = 30;

export default async function RutasPage() {
  const rutas = await getRutas();

  return (
    <>
      <JsonLd
        data={buildJsonLdGraph([
          buildBreadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Rutas IA", path: "/rutas-ia" },
          ]),
          {
            "@type": "ItemList",
            name: "Rutas formativas de Formación&cia",
            numberOfItems: rutas.length,
            itemListElement: rutas.map((ruta, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: ruta.titulo,
              url: `/rutas-ia/${ruta.slug}`,
            })),
          },
        ])}
      />

      <Breadcrumbs items={[{ name: "Rutas IA" }]} />

      <PageHero
        eyebrow="Pilar 3 · Formación aplicada"
        title="Cuatro rutas para pasar de la curiosidad al proyecto real"
        description="Itinerarios estructurados con módulos, entregables y proyecto final, pensados con rigor pedagógico y contexto de la Sierra Oeste. Cada ruta incluye una guía legible y descargable para empezar desde cero."
      >
        <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-300">
          <span className="rounded-full border border-white/20 px-3 py-1.5">4 rutas · 260 h</span>
          <span className="rounded-full border border-white/20 px-3 py-1.5">Guías gratuitas</span>
          <span className="rounded-full border border-white/20 px-3 py-1.5">
            Sin comprar cursos
          </span>
        </div>
      </PageHero>

      <section className="shell py-12 sm:py-16" aria-labelledby="rutas-listado">
        <h2 id="rutas-listado" className="sr-only">
          Las cuatro rutas formativas
        </h2>
        <ul className="grid gap-5 lg:grid-cols-2">
          {rutas.map((ruta) => (
            <li key={ruta.slug} className={`${card} card-hover flex h-full flex-col p-6 sm:p-7`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={BADGES[ruta.accent]}>{ruta.area}</span>
                <span className="text-xs font-medium text-ink-600">{ruta.nivel}</span>
                <span className="text-xs font-medium text-ink-600">· {ruta.duracion}</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-semibold leading-snug text-ink-900">
                {ruta.titulo}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">{ruta.resumen}</p>

              <ul className="mt-4 space-y-2 text-sm text-ink-700">
                {ruta.resultados.slice(0, 3).map((resultado) => (
                  <li key={resultado} className="flex items-start gap-2">
                    <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                    <span>{resultado}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 text-xs font-medium text-ink-600">
                {ruta.modulos.length} módulos · {ruta.horas} horas · proyecto final
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Link href={`/rutas-ia/${ruta.slug}`} className={btnPrimary}>
                  Ver la ruta completa
                  <Icon name="arrow" className="size-4" />
                  <span className="sr-only">: {ruta.titulo}</span>
                </Link>
                <a
                  href={`/rutas-ia/${ruta.slug}/guia`}
                  className={btnSecondary}
                  download={`guia-${ruta.slug}.txt`}
                >
                  Descargar guía
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-surface-200 bg-white" aria-labelledby="metodo">
        <div className="shell py-16 sm:py-20">
          <SectionHeading
            eyebrow="Cómo aprovechar una ruta"
            title="El método importa más que la herramienta"
            description="No hay atajos. Hay un orden que funciona y que hemos visto repetirse en decenas de personas de la comunidad."
          />
          <h2 id="metodo" className="sr-only">
            Método de estudio
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {METODO.map((paso, index) => (
              <li key={paso.titulo} className="rounded-2xl border border-surface-200 bg-surface-50 p-5">
                <span className="font-display text-sm font-semibold text-accent-700">
                  0{index + 1}
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-ink-900">
                  {paso.titulo}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{paso.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="pt-14">
        <CtaBand
          title="Elige tu ruta y empieza esta semana"
          description="Abre la guía, bloquea dos sesiones y publica el primer entregable. Si te atascas, el foro está abierto."
          primaryHref="/comunidad#unirse"
          primaryLabel="Unirme a la comunidad"
          secondaryHref="/eventos"
          secondaryLabel="Ver talleres prácticos"
        />
      </div>
    </>
  );
}
