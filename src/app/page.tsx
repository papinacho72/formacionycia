import type { Metadata } from "next";
import Link from "next/link";

import { Icon, type IconName } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import {
  CtaBand,
  FaqSection,
  MetricGrid,
  SectionHeading,
  TestimonialGrid,
} from "@/components/sections";
import {
  FAQ_PORTADA,
  METRICAS,
  TESTIMONIOS,
} from "@/lib/data/comunidad";
import { getEventos, getOfertas, getRutas } from "@/lib/data/queries";
import { formatFecha } from "@/lib/format";
import { buildFaqJsonLd, buildJsonLdGraph } from "@/lib/seo";
import { SITE } from "@/lib/site";
import {
  badgeCobalt,
  badgeAccent,
  badgeSlate,
  btnGhostOnDark,
  btnPrimary,
  btnPrimaryOnDark,
  btnSecondary,
  card,
} from "@/lib/styles";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: SITE.description,
};

interface Pilar {
  numero: string;
  icono: IconName;
  titulo: string;
  href: string;
  descripcion: string;
  puntos: string[];
}

const PILARES: Pilar[] = [
  {
    numero: "01",
    icono: "briefcase",
    titulo: "Bolsa de Prácticas y Primer Empleo Junior",
    href: "/ofertas",
    descripcion:
      "Ofertas con condiciones claras en Valdemorillo, Villanueva, El Escorial, Colmenarejo y Majadahonda. Sin humo y sin «ya te llamaremos».",
    puntos: [
      "Prácticas curriculares y extracurriculares",
      "Contratos de formación y primer empleo",
      "Filtros por municipio, modalidad, tipo y área",
    ],
  },
  {
    numero: "02",
    icono: "calendar",
    titulo: "Eventos, Meetups & Talleres",
    href: "/eventos",
    descripcion:
      "Una agenda viva de encuentros presenciales en la sierra y sesiones online. Aprender con gente de tu comarca cambia la experiencia.",
    puntos: [
      "Talleres de desarrollo con agentes de IA",
      "Hackathon local con retos de pueblo",
      "Charlas de empleabilidad tech y entrevistas relámpago",
    ],
  },
  {
    numero: "03",
    icono: "route",
    titulo: "Rutas Formativas & Recursos IA",
    href: "/rutas-ia",
    descripcion:
      "Cuatro itinerarios con rigor pedagógico, entregables y proyecto final. Guías legibles paso a paso para empezar desde cero.",
    puntos: [
      "IA aplicada a negocio y productividad",
      "Fullstack con agentes de IA",
      "Data Science y ciberseguridad con IA",
    ],
  },
  {
    numero: "04",
    icono: "chat",
    titulo: "Foro & Comunidad",
    href: "/comunidad",
    descripcion:
      "Un tablón donde las preguntas se responden de verdad. Presentaciones, dudas de código, revisión de portfolio y proyectos colaborativos.",
    puntos: [
      "Cuatro categorías con hilos y respuestas persistentes",
      "Mentoría de personas que trabajan en la zona",
      "Equipos para el hackathon y proyectos locales",
    ],
  },
  {
    numero: "05",
    icono: "building",
    titulo: "Empresas, Centros Formativos & FUNDAE",
    href: "/empresas-alianzas",
    descripcion:
      "Alianzas abiertas con centros de FP, academias y pymes de la Sierra Oeste, respaldadas por la ingeniería de Web&cia y el diseño de Design&cia. Talento junior validado y formación corporativa bonificable.",
    puntos: [
      "Convenio de prácticas sin coste",
      "Preselección de tres perfiles por vacante",
      "Formación FUNDAE con gestión documental",
    ],
  },
];

export const revalidate = 30;

export default async function HomePage() {
  const [ofertas, eventos, rutas] = await Promise.all([
    getOfertas(),
    getEventos(),
    getRutas(),
  ]);
  const eventosOrdenados = [...eventos].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const proximoEvento = eventosOrdenados[0];
  const proximosEventos = eventosOrdenados.slice(0, 3);
  const ofertasDestacadas = ofertas.filter((oferta) => oferta.destacada).slice(0, 3);

  return (
    <>
      <JsonLd data={buildJsonLdGraph([buildFaqJsonLd(FAQ_PORTADA)])} />

      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div aria-hidden="true" className="absolute inset-0 hero-grid" />
        <div className="shell relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.16fr_0.84fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-accent-200">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-300" />
              Comunidad tech gratuita · Sierra Oeste de Madrid
            </p>
            <h1 className="mt-6 max-w-3xl font-display text-[2.6rem] font-semibold leading-[1.03] tracking-tight sm:text-6xl">
              Tu carrera tech y tu salto en IA empiezan aquí
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
              Comunidad, prácticas y formación aplicada en{" "}
              <strong className="font-semibold text-white">Valdemorillo</strong> y la{" "}
              <strong className="font-semibold text-white">Sierra Oeste de Madrid</strong>.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/comunidad#unirse" className={btnPrimaryOnDark}>
                Unirme gratis a la comunidad
                <Icon name="arrow" className="size-4" />
              </Link>
              <Link href="/ofertas" className={btnGhostOnDark}>
                Ver ofertas junior
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-slate-300">
              {[
                "Gratis para siempre",
                "Sin experiencia previa",
                "6 municipios y remoto",
              ].map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <Icon name="check" className="size-4 text-accent-300" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {proximoEvento ? (
            <aside
              aria-label="Próximo encuentro de la comunidad"
              className="relative rounded-3xl border border-white/15 bg-white/[0.06] p-6 shadow-float backdrop-blur-sm sm:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-accent-200">
                  Próximo encuentro
                </span>
                <span className="rounded-full bg-accent-400/15 px-2.5 py-1 text-[0.68rem] font-semibold text-accent-200 ring-1 ring-accent-400/30">
                  Gratis
                </span>
              </div>
              <p className="mt-4 text-sm text-slate-300">
                {formatFecha(proximoEvento.fecha)} · {proximoEvento.hora} h
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold leading-snug text-white">
                {proximoEvento.titulo}
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                {proximoEvento.lugar} · {proximoEvento.municipio}
              </p>
              <div className="mt-5 flex items-center gap-2 text-xs text-accent-200">
                <Icon name="users" className="size-4" />
                <span>
                  {proximoEvento.plazasLibres} plazas libres de {proximoEvento.plazas}
                </span>
              </div>
              <Link
                href={`/eventos#${proximoEvento.id}`}
                className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink-900 transition-colors hover:bg-surface-100"
              >
                Reservar mi plaza
                <Icon name="arrow" className="size-4" />
              </Link>
              <p className="mt-3 text-center text-[0.68rem] text-slate-400">
                Inscripción en un clic, sin cuenta.
              </p>
            </aside>
          ) : null}
        </div>
      </section>

      <section aria-label="Métricas de impacto" className="shell -mt-8 relative z-10 pb-4 sm:-mt-10">
        <MetricGrid metricas={METRICAS} />
        <p className="mt-2 text-xs text-ink-600">
          Cifras agregadas de la comunidad a 2 de diciembre de 2026. Las actualizamos cada
          trimestre con los datos de participación y convenios.
        </p>
      </section>

      <section className="shell py-16 sm:py-24" aria-labelledby="pilares-titulo">
        <SectionHeading
          eyebrow="Los cinco pilares"
          title="Un ecosistema local, cinco formas de avanzar"
          description="Formación&cia no es un curso suelto ni un grupo de WhatsApp. Es una estructura con ofertas, agenda, rutas, comunidad y empresas que se sostienen entre sí."
        />
        <h2 id="pilares-titulo" className="sr-only">
          Los cinco pilares de Formación&cia
        </h2>
        <ul className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {PILARES.map((pilar) => (
            <li key={pilar.numero} className={`${card} card-hover flex flex-col p-6`}>
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-accent-50 text-accent-700 ring-1 ring-accent-200">
                  <Icon name={pilar.icono} className="size-5" />
                </span>
                <span aria-hidden="true" className="font-display text-sm font-semibold text-ink-500">
                  {pilar.numero}
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-ink-900">
                {pilar.titulo}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-700">{pilar.descripcion}</p>
              <ul className="mt-4 space-y-2 text-sm text-ink-700">
                {pilar.puntos.map((punto) => (
                  <li key={punto} className="flex items-start gap-2">
                    <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-600" />
                    <span>{punto}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={pilar.href}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-700 hover:text-accent-800"
              >
                Explorar
                <span className="sr-only"> {pilar.titulo}</span>
                <Icon name="arrow" className="size-4" />
              </Link>
            </li>
          ))}

          <li className="relative overflow-hidden rounded-2xl bg-ink-900 p-6 text-white shadow-card">
            <div aria-hidden="true" className="absolute inset-0 hero-grid opacity-70" />
            <div className="relative flex h-full flex-col">
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-accent-200">
                Empieza hoy
              </span>
              <p className="mt-3 font-display text-2xl font-semibold leading-snug">
                ¿No sabes por dónde entrar?
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Elige una ruta de cero, apúntate al próximo meetup y publica tu primer proyecto.
                En cuatro semanas tienes algo que enseñar.
              </p>
              <Link
                href="/rutas-ia"
                className="mt-auto inline-flex min-h-11 items-center gap-2 pt-6 text-sm font-semibold text-accent-200 hover:text-white"
              >
                Ver rutas de cero
                <Icon name="arrow" className="size-4" />
              </Link>
            </div>
          </li>
        </ul>
      </section>

      <section className="border-y border-surface-200 bg-white" aria-labelledby="sinergia-titulo">
        <div className="shell grid gap-8 py-16 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="relative overflow-hidden rounded-3xl bg-ink-900 p-8 text-white">
            <div aria-hidden="true" className="absolute inset-0 hero-grid opacity-70" />
            <div className="relative">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-accent-200">
                Ecosistema Web&cia · Design&cia · Formación&cia
              </p>
              <p className="mt-4 font-display text-2xl font-semibold leading-tight">
                Web&cia <span className="text-accent-300">×</span> Design&cia{" "}
                <span className="text-accent-300">×</span> Formación&cia
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Ingeniería de IA, producto digital y diseño UX/UI desde nuestros estudios en
                Valdemorillo. Proyectos reales que se convierten en el primer portfolio de la
                comunidad.
              </p>
              <dl className="mt-6 grid gap-4 border-t border-white/15 pt-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-400">Ingeniería y producto</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-white">Web&cia</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Diseño y experiencia</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-white">
                    Design&cia
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div>
            <h2
              id="sinergia-titulo"
              className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl"
            >
              Del aula a la empresa, sin salir de la Sierra Oeste
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-700">
              Nuestra red está abierta a centros de FP, academias y pymes de la Sierra Oeste, con
              la ingeniería de Web&cia y el diseño de Design&cia detrás. Hacemos de puente entre el
              aula y proyectos reales de producto digital e IA, con criterio y sin promesas
              infladas.
            </p>
            <ul className="mt-6 space-y-4">
              {[
                {
                  titulo: "Prácticas con tutoría real",
                  texto:
                    "Cada estudiante tiene un tutor de empresa y un plan con entregables. No hay prácticas de cafés.",
                },
                {
                  titulo: "Talento validado, no currículums en masa",
                  texto:
                    "Las empresas reciben tres perfiles con proyecto revisado y evaluación de competencias.",
                },
                {
                  titulo: "Formación que se bonifica",
                  texto:
                    "Programas FUNDAE para equipos que necesitan IA aplicada sin parar la producción.",
                },
              ].map((item) => (
                <li key={item.titulo} className="flex gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent-50 text-accent-700 ring-1 ring-accent-200">
                    <Icon name="check" className="size-3.5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink-900">{item.titulo}</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-700">{item.texto}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/empresas-alianzas" className={btnPrimary}>
                Quiero firmar un convenio
              </Link>
              <Link href="/empresas-alianzas#fundae" className={btnSecondary}>
                Ver formación FUNDAE
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-16 sm:py-24" aria-labelledby="agenda-titulo">
        <SectionHeading
          eyebrow="Agenda"
          title="Lo próximo en la sierra"
          description="Meetups, talleres y hackathons gratuitos. Inscripción en un clic, sin cuenta y sin letra pequeña."
          action={
            <Link href="/eventos" className={btnSecondary}>
              Ver agenda completa
            </Link>
          }
        />
        <h2 id="agenda-titulo" className="sr-only">
          Próximos eventos
        </h2>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {proximosEventos.map((evento) => (
            <li key={evento.id} className={`${card} card-hover flex flex-col`}>
              <div className="flex items-start gap-4 p-6">
                <div className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-ink-900 py-2.5 text-white">
                  <span className="text-[0.6rem] font-semibold uppercase tracking-widest text-accent-200">
                    {new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: "Europe/Madrid" })
                      .format(new Date(`${evento.fecha}T12:00:00+01:00`))
                      .replace(".", "")}
                  </span>
                  <span className="font-display text-xl font-semibold leading-none">
                    {evento.fecha.slice(8, 10)}
                  </span>
                </div>
                <div>
                  <span className={badgeSlate}>{evento.tipo}</span>
                  <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink-900">
                    {evento.titulo}
                  </h3>
                </div>
              </div>
              <div className="mt-auto space-y-2 border-t border-surface-100 px-6 py-4 text-xs text-ink-600">
                <p className="inline-flex items-center gap-1.5">
                  <Icon name="pin" className="size-3.5 text-accent-600" />
                  {evento.municipio} · {evento.formato}
                </p>
                <p className="inline-flex items-center gap-1.5">
                  <Icon name="clock" className="size-3.5 text-accent-600" />
                  {evento.hora} h · {evento.duracion}
                </p>
              </div>
              <Link
                href={`/eventos#${evento.id}`}
                className="flex items-center justify-between border-t border-surface-100 px-6 py-3.5 text-sm font-semibold text-accent-700 hover:bg-accent-50/60"
              >
                Apuntarme
                <Icon name="arrow" className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-surface-200 bg-surface-100/60" aria-labelledby="rutas-titulo">
        <div className="shell py-16 sm:py-24">
          <SectionHeading
            eyebrow="Rutas formativas"
            title="Cuatro itinerarios, un objetivo: que puedas demostrarlo"
            description="Cada ruta tiene módulos, entregables, proyecto final y una guía que puedes seguir sin comprar nada. Empieza por donde estés."
            action={
              <Link href="/rutas-ia" className={btnSecondary}>
                Ver las cuatro rutas
              </Link>
            }
          />
          <h2 id="rutas-titulo" className="sr-only">
            Rutas formativas de IA
          </h2>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2">
            {rutas.map((ruta) => (
              <li key={ruta.slug} className={`${card} card-hover p-6`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={badgeAccent}>{ruta.area}</span>
                  <span className="text-xs font-medium text-ink-600">{ruta.nivel}</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-ink-900">
                  {ruta.titulo}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{ruta.resumen}</p>
                <p className="mt-4 text-xs font-medium text-ink-600">
                  {ruta.duracion} · {ruta.modulos.length} módulos · proyecto final
                </p>
                <Link
                  href={`/rutas-ia/${ruta.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-700 hover:text-accent-800"
                >
                  Ver la guía
                  <span className="sr-only"> de {ruta.titulo}</span>
                  <Icon name="arrow" className="size-4" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="shell py-16 sm:py-24" aria-labelledby="ofertas-titulo">
        <SectionHeading
          eyebrow="Bolsa de talento"
          title="Ofertas que se pueden leer en un minuto"
          description="Condiciones, municipio, modalidad y compensación desde el primer vistazo. Sin «salario competitivo» escondido en la letra pequeña."
          action={
            <Link href="/ofertas" className={btnSecondary}>
              Ver las {ofertas.length} ofertas
            </Link>
          }
        />
        <h2 id="ofertas-titulo" className="sr-only">
          Ofertas destacadas
        </h2>
        <ul className="mt-10 space-y-4">
          {ofertasDestacadas.map((oferta) => (
            <li key={oferta.id} className={`${card} overflow-hidden`}>
              <Link
                href={`/ofertas#${oferta.id}`}
                className="flex flex-col gap-4 p-6 transition-colors hover:bg-accent-50/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={badgeCobalt}>{oferta.tipo}</span>
                    <span className="text-xs font-medium text-ink-600">
                      {oferta.municipio} · {oferta.modalidad}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-ink-900">
                    {oferta.titulo}
                  </h3>
                  <p className="mt-1 text-sm text-ink-700">
                    {oferta.empresa} · {oferta.area}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <span className="text-sm font-semibold text-accent-700">
                    {oferta.compensacion}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-600">
                    Ver detalle
                    <Icon name="arrow" className="size-3.5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-surface-200 bg-white" aria-labelledby="historias-titulo">
        <div className="shell py-16 sm:py-24">
          <SectionHeading
            eyebrow="Historias de primeros pasos"
            title="Personas reales de la Sierra Oeste"
            description="Sin casos de Silicon Valley. Vecinas y vecinos que empezaron desde cero y hoy trabajan, automatizan su negocio o han encontrado su primera práctica."
          />
          <h2 id="historias-titulo" className="sr-only">
            Testimonios de la comunidad
          </h2>
          <div className="mt-10">
            <TestimonialGrid testimonios={TESTIMONIOS} />
          </div>
        </div>
      </section>

      <FaqSection
        items={FAQ_PORTADA}
        description="Lo que más nos preguntan por correo y en los meetups. Si falta algo, escríbenos."
      />

      <CtaBand
        title="Tu primer paso no requiere experiencia. Requiere decidirlo."
        description="Únete gratis, elige una ruta y apúntate al próximo encuentro. La comunidad está hecha de gente que empezó igual que tú."
        primaryHref="/comunidad#unirse"
        primaryLabel="Unirme gratis"
        secondaryHref="/rutas-ia"
        secondaryLabel="Elegir mi ruta"
      />
    </>
  );
}
