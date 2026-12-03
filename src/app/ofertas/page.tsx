import type { Metadata } from "next";
import Link from "next/link";

import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { OfertasExplorer } from "@/components/ofertas/OfertasExplorer";
import { Breadcrumbs, CtaBand, PageHero } from "@/components/sections";
import { getOfertas } from "@/lib/data/queries";
import { getSessionStudent } from "@/lib/student-session";
import { buildBreadcrumbJsonLd, buildJsonLdGraph, buildPageSocial, absoluteUrl } from "@/lib/seo";
import { badgeAccent, btnSecondary, card } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Bolsa de prácticas y primer empleo junior",
  description:
    "Ofertas de prácticas curriculares y extracurriculares, contratos de formación y empleo junior en Valdemorillo, Villanueva de la Cañada, El Escorial, Colmenarejo, Majadahonda y remoto. Filtra por municipio, modalidad, tipo y área.",
  alternates: { canonical: "/ofertas" },
  ...buildPageSocial(
    "/ofertas",
    "Bolsa de prácticas y primer empleo junior · Formación&cia",
    "Prácticas y primer empleo junior en la Sierra Oeste de Madrid, con condiciones claras y candidatura directa.",
  ),
};

const PASOS = [
  {
    titulo: "Filtra sin ruido",
    texto:
      "Municipio, modalidad, tipo y área. Si una oferta no encaja con tu vida, no pierdas el tiempo abriéndola.",
  },
  {
    titulo: "Lee las condiciones",
    texto:
      "Compensación, duración, jornada e incorporación están en el primer vistazo. Si algo no aparece, pregúntanos.",
  },
  {
    titulo: "Aplica en un minuto",
    texto:
      "Un formulario breve llega directo a la empresa. Sin cuenta, sin currículum en PDF obligatorio y sin intermediarios.",
  },
];

export const revalidate = 0;

export default async function OfertasPage() {
  const [ofertas, student] = await Promise.all([getOfertas(), getSessionStudent()]);

  const itemList = {
    "@type": "ItemList",
    "@id": `${absoluteUrl("/ofertas")}#listado`,
    name: "Ofertas de prácticas y empleo junior en la Sierra Oeste",
    numberOfItems: ofertas.length,
    itemListElement: ofertas.map((oferta, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `${oferta.titulo} · ${oferta.empresa}`,
      url: `${absoluteUrl("/ofertas")}#${oferta.id}`,
    })),
  };

  return (
    <>
      <JsonLd
        data={buildJsonLdGraph([
          buildBreadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Ofertas", path: "/ofertas" },
          ]),
          itemList,
        ])}
      />

      <Breadcrumbs items={[{ name: "Prácticas y empleo" }]} />

      <PageHero
        eyebrow="Pilar 1 · Bolsa de talento"
        title="Prácticas y primer empleo junior, con las condiciones a la vista"
        description="Ofertas reales de empresas y centros de la Sierra Oeste. Filtra por municipio, modalidad, tipo y área; abre el detalle y envía tu candidatura sin crear una cuenta."
      >
        <ul className="flex flex-wrap gap-2 text-xs font-medium text-slate-300">
          <li className="rounded-full border border-white/20 px-3 py-1.5">
            {ofertas.length} ofertas activas
          </li>
          <li className="rounded-full border border-white/20 px-3 py-1.5">
            Compensación siempre publicada
          </li>
          <li className="rounded-full border border-white/20 px-3 py-1.5">
            Respuesta en 48 h laborables
          </li>
        </ul>
      </PageHero>

      <OfertasExplorer
        ofertas={ofertas}
        studentName={student?.fullName ?? null}
        studentEmail={student?.email ?? null}
      />

      <section className="border-t border-surface-200 bg-white" aria-labelledby="como-funciona">
        <div className="shell py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-700">
              Cómo funciona
            </p>
            <h2
              id="como-funciona"
              className="mt-2 font-display text-2xl font-semibold text-ink-900 sm:text-3xl"
            >
              Buscar prácticas no debería ser un trabajo
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-700">
              Publicamos solo ofertas que hemos revisado. Si una empresa no indica compensación o
              pide experiencia previa para unas prácticas, no entra en la bolsa.
            </p>
          </div>

          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {PASOS.map((paso, index) => (
              <li key={paso.titulo} className={`${card} p-6`}>
                <span className="grid size-9 place-items-center rounded-full bg-ink-900 font-display text-sm font-semibold text-accent-200">
                  {index + 1}
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-ink-900">
                  {paso.titulo}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{paso.texto}</p>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-cobalt-200 bg-cobalt-100/60 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <Icon name="spark" className="mt-0.5 size-5 shrink-0 text-cobalt-600" />
              <div>
                <p className="text-sm font-semibold text-ink-900">
                  ¿Eres empresa y quieres publicar una vacante?
                </p>
                <p className="mt-1 text-sm text-ink-700">
                  Publicamos gratis si el puesto es junior o de prácticas y las condiciones son
                  claras. Cuéntanoslo y lo revisamos.
                </p>
              </div>
            </div>
            <Link href="/empresas-alianzas#contacto" className={`${btnSecondary} shrink-0`}>
              Publicar una oferta
            </Link>
          </div>

          <p className="mt-6 flex flex-wrap items-center gap-2 text-xs text-ink-600">
            <span className={badgeAccent}>Consejo</span>
            <span>
              Aplica a tres ofertas bien elegidas, no a veinte al azar. Un mensaje específico
              multiplica las respuestas.
            </span>
          </p>
        </div>
      </section>

      <CtaBand
        title="¿Aún no tienes proyecto que enseñar?"
        description="Empieza por una ruta de cero, publica el proyecto y vuelve a la bolsa con algo real que defender en una entrevista."
        primaryHref="/rutas-ia"
        primaryLabel="Ver rutas formativas"
        secondaryHref="/eventos"
        secondaryLabel="Ir a un meetup"
      />
    </>
  );
}
