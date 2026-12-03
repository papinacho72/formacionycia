import type { Metadata } from "next";

import { ComunidadBoard } from "@/components/comunidad/ComunidadBoard";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs, PageHero } from "@/components/sections";
import { CATEGORIAS } from "@/lib/data/comunidad";
import { getHilos } from "@/lib/data/queries";
import { buildBreadcrumbJsonLd, buildJsonLdGraph, buildPageSocial } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Foro y comunidad tech de la Sierra Oeste",
  description:
    "Tablón comunitario de Formación&cia: presentaciones, dudas de código e IA, revisión de portfolio y proyectos colaborativos en Valdemorillo y la Sierra Oeste de Madrid. Gratis y sin cuotas.",
  alternates: { canonical: "/comunidad" },
  ...buildPageSocial(
    "/comunidad",
    "Foro y comunidad · Formación&cia",
    "Preguntas que se responden de verdad, revisión de portfolio y proyectos colaborativos de la Sierra Oeste.",
  ),
};

export const revalidate = 30;

export default async function ComunidadPage() {
  const hilos = await getHilos();

  return (
    <>
      <JsonLd
        data={buildJsonLdGraph([
          buildBreadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Comunidad", path: "/comunidad" },
          ]),
        ])}
      />

      <Breadcrumbs items={[{ name: "Comunidad" }]} />

      <PageHero
        eyebrow="Pilar 4 · Foro y comunidad"
        title="Un tablón donde las preguntas se responden de verdad"
        description="Presentaciones, dudas de código e IA, revisión honesta de portfolio y equipos para proyectos de la Sierra Oeste. Sin cuotas, sin spam y sin respuestas de «depende»."
      >
        <ul className="flex flex-wrap gap-2 text-xs font-medium text-slate-300">
          <li className="rounded-full border border-white/20 px-3 py-1.5">
            {hilos.length} hilos abiertos
          </li>
          <li className="rounded-full border border-white/20 px-3 py-1.5">
            {hilos.reduce((total, hilo) => total + hilo.respuestas.length, 0)} respuestas
          </li>
          <li className="rounded-full border border-white/20 px-3 py-1.5">
            Mentoría de profesionales de la zona
          </li>
        </ul>
      </PageHero>

      <ComunidadBoard hilosIniciales={hilos} categorias={CATEGORIAS} />

      <section className="border-t border-surface-200 bg-white" aria-labelledby="normas-titulo">
        <div className="shell py-14 sm:py-16">
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2
                id="normas-titulo"
                className="font-display text-2xl font-semibold text-ink-900"
              >
                Tres normas, ninguna burocrática
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">
                La comunidad se cuida sola si cada persona llega con respeto y contexto. Estas
                son las únicas reglas que moderamos.
              </p>
            </div>
            <ol className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  titulo: "Contexto primero",
                  texto:
                    "Pega el error completo, lo que ya probaste y el resultado esperado. Sin eso, nadie puede ayudarte bien.",
                },
                {
                  titulo: "Crítica con respeto",
                  texto:
                    "Señala el problema y propón una alternativa. Nunca ataques a la persona ni a su nivel.",
                },
                {
                  titulo: "Cero ventas",
                  texto:
                    "No se permite reclutamiento masivo, cursos de pago encubiertos ni datos de terceros.",
                },
              ].map((norma, index) => (
                <li key={norma.titulo} className="rounded-2xl border border-surface-200 bg-surface-50 p-5">
                  <span className="font-display text-sm font-semibold text-accent-700">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2 font-display text-base font-semibold text-ink-900">
                    {norma.titulo}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{norma.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
