import type { Metadata } from "next";
import Link from "next/link";

import { EventosAgenda } from "@/components/eventos/EventosAgenda";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs, CtaBand, PageHero } from "@/components/sections";
import { getEventos } from "@/lib/data/queries";
import { getSessionStudent } from "@/lib/student-session";
import {
  buildBreadcrumbJsonLd,
  buildEventJsonLd,
  buildJsonLdGraph,
  buildPageSocial,
} from "@/lib/seo";
import { btnSecondary, card } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Eventos, meetups y talleres en la Sierra Oeste",
  description:
    "Agenda gratuita de meetups, talleres de IA, hackathons y charlas de empleabilidad en Valdemorillo, Villanueva de la Cañada, El Escorial y Colmenarejo. Inscripción en un clic.",
  alternates: { canonical: "/eventos" },
  ...buildPageSocial(
    "/eventos",
    "Eventos y talleres · Formación&cia",
    "Meetups presenciales en la Sierra Oeste y sesiones online sobre desarrollo con agentes de IA, datos y empleabilidad tech.",
  ),
};

const FORMATOS = [
  {
    icono: "pin" as const,
    titulo: "Presencial en la sierra",
    texto:
      "Centros culturales, bibliotecas y coworkings de Valdemorillo, El Escorial, Villanueva y Colmenarejo. A menos de 20 minutos de casa.",
  },
  {
    icono: "users" as const,
    titulo: "Online en directo",
    texto:
      "Sesiones con preguntas en vivo y grabación posterior. Si no puedes asistir, el material queda disponible para la comunidad.",
  },
  {
    icono: "spark" as const,
    titulo: "Siempre gratis",
    texto:
      "Ningún evento de la agenda tiene coste para quien asiste. El patrocinio local y los convenios cubren sala, materiales y ponentes.",
  },
];

export const revalidate = 0;

export default async function EventosPage() {
  const [eventos, student] = await Promise.all([getEventos(), getSessionStudent()]);

  return (
    <>
      <JsonLd
        data={buildJsonLdGraph([
          buildBreadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Eventos", path: "/eventos" },
          ]),
          ...eventos.map((evento) => buildEventJsonLd(evento)),
        ])}
      />

      <Breadcrumbs items={[{ name: "Eventos" }]} />

      <PageHero
        eyebrow="Pilar 2 · Agenda"
        title="Encuentros que ocurren cerca de ti"
        description="Meetups, talleres prácticos, hackathons y charlas de empleabilidad. Presenciales en la Sierra Oeste y online para quien no puede acercarse. Todos gratuitos y con inscripción en un clic."
      >
        <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-300">
          <span className="rounded-full border border-white/20 px-3 py-1.5">
            {eventos.length} encuentros programados
          </span>
          <span className="rounded-full border border-white/20 px-3 py-1.5">
            {eventos.reduce((total, evento) => total + evento.plazasLibres, 0)} plazas libres
          </span>
          <span className="rounded-full border border-white/20 px-3 py-1.5">
            Inscripción sin cuenta
          </span>
        </div>
      </PageHero>

      <EventosAgenda eventos={eventos} studentName={student?.fullName ?? null} />

      <section className="border-t border-surface-200 bg-white" aria-labelledby="como-son">
        <div className="shell py-14 sm:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-700">
              Cómo son nuestros encuentros
            </p>
            <h2
              id="como-son"
              className="mt-2 font-display text-2xl font-semibold text-ink-900 sm:text-3xl"
            >
              Prácticos, cercanos y sin postureo
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-700">
              No venimos a vender humo ni a proyectar diapositivas durante una hora. Cada sesión
              tiene una parte de práctica guiada y un espacio real para preguntar.
            </p>
          </div>

          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {FORMATOS.map((formato) => (
              <li key={formato.titulo} className={`${card} p-6`}>
                <span className="grid size-10 place-items-center rounded-xl bg-accent-50 text-accent-700 ring-1 ring-accent-200">
                  <Icon name={formato.icono} className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-ink-900">
                  {formato.titulo}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{formato.texto}</p>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-surface-200 bg-surface-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-ink-900">
                ¿Tienes una sala, un reto o un tema que enseñar?
              </p>
              <p className="mt-1 text-sm text-ink-700">
                Buscamos espacios en la sierra y personas dispuestas a compartir lo que saben.
              </p>
            </div>
            <Link href="/empresas-alianzas#contacto" className={`${btnSecondary} shrink-0`}>
              Proponer un evento
            </Link>
          </div>
        </div>
      </section>

      <div className="pt-14">
        <CtaBand
          title="Aprender rodeado de gente de tu comarca cambia el resultado"
          description="Apúntate a un taller, trae tu portátil y conoce a quien está en tu misma situación. Después, preséntate en el foro."
          primaryHref="/unirme"
          primaryLabel="Unirme gratis"
          secondaryHref="/rutas-ia"
          secondaryLabel="Ver rutas formativas"
        />
      </div>
    </>
  );
}
