import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { ProfileForm } from "@/components/campus/ProfileForm";
import { getEventos, getOfertas, getRutas } from "@/lib/data/queries";
import { formatFecha } from "@/lib/format";
import { getSessionStudent } from "@/lib/student-session";
import { getStudentDashboard } from "@/lib/student-store";
import { firstName } from "@/lib/student-types";
import {
  badgeAccent,
  badgeCobalt,
  badgeSlate,
  btnPrimary,
  btnSecondary,
  btnSmall,
  card,
} from "@/lib/styles";

export const metadata: Metadata = {
  title: "Mi Campus",
  description:
    "Tu campus privado de Formación&cia: perfil, rutas, eventos, candidaturas y diplomas verificables.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/mi-campus" },
};

export const dynamic = "force-dynamic";

const ESTADOS: Record<string, string> = {
  new: "En revisión",
  reviewed: "Revisada",
  contacted: "Contactada",
  discarded: "Cerrada",
  confirmed: "Confirmada",
  waitlist: "En lista de espera",
  cancelled: "Cancelada",
  active: "En curso",
  completed: "Completada",
  paused: "En pausa",
};

const SECCIONES = [
  { href: "#perfil", label: "Mi Perfil" },
  { href: "#cursos", label: "Mis Cursos" },
  { href: "#eventos", label: "Mis Eventos" },
  { href: "#candidaturas", label: "Mis Candidaturas" },
  { href: "#diplomas", label: "Mis Diplomas" },
];

function SectionTitle({
  id,
  title,
  subtitle,
  action,
}: {
  id: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id={id} className="font-display text-2xl font-semibold text-ink-900">
          {title}
        </h2>
        <p className="mt-1 text-sm text-ink-700">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function EmptyState({
  children,
  href,
  label,
}: {
  children: ReactNode;
  href?: string;
  label?: string;
}) {
  return (
    <div className="mt-4 rounded-2xl border border-dashed border-surface-300 bg-white p-6 text-sm leading-relaxed text-ink-700">
      {children}
      {href && label ? (
        <Link href={href} className={`${btnSmall} mt-3`}>
          {label}
        </Link>
      ) : null}
    </div>
  );
}

export default async function MiCampusPage() {
  const student = await getSessionStudent();
  if (!student) redirect("/entrar?next=/mi-campus");

  const [dashboard, eventos, ofertas, rutas] = await Promise.all([
    getStudentDashboard(student),
    getEventos(),
    getOfertas(),
    getRutas(),
  ]);

  const eventById = new Map(eventos.map((evento) => [evento.id, evento]));
  const offerById = new Map(ofertas.map((oferta) => [oferta.id, oferta]));
  const routeTitle = new Map(rutas.map((ruta) => [ruta.slug, ruta.titulo]));
  const miembroDesde = formatFecha(student.createdAt.slice(0, 10));

  const stats = [
    { label: "Rutas", value: dashboard.courses.length },
    { label: "Eventos", value: dashboard.events.length },
    { label: "Candidaturas", value: dashboard.applications.length },
    { label: "Diplomas", value: dashboard.diplomas.length },
  ];

  return (
    <>
      <section className="bg-ink-900 text-white">
        <div className="shell py-10 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-300">
            Mi Campus · Área privada
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">
            Hola, {firstName(student.fullName)}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Aquí tienes tu ficha completa: perfil editable, rutas con progreso, eventos,
            candidaturas y diplomas verificables emitidos por Webycia OS.
          </p>

          <ul className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-slate-200">
            <li className="rounded-full border border-white/20 px-3 py-1.5">
              {student.municipality}
            </li>
            <li className="rounded-full border border-white/20 px-3 py-1.5">
              {student.profile} · {student.level}
            </li>
            {student.areas.map((area) => (
              <li key={area} className="rounded-full border border-white/20 px-3 py-1.5">
                {area}
              </li>
            ))}
          </ul>

          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/15 bg-white/5 p-4">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-display text-3xl font-semibold">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="shell py-8 sm:py-10">
        <nav aria-label="Secciones de Mi Campus" className="flex flex-wrap gap-2">
          {SECCIONES.map((seccion) => (
            <a
              key={seccion.href}
              href={seccion.href}
              className="inline-flex min-h-9 items-center rounded-full border border-surface-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-700 transition-colors hover:border-accent-400 hover:text-accent-700"
            >
              {seccion.label}
            </a>
          ))}
        </nav>

        <div className="mt-8 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <section
            id="perfil"
            aria-labelledby="perfil-titulo"
            className={`${card} scroll-mt-28 p-6 sm:p-7 lg:sticky lg:top-24`}
          >
            <SectionTitle
              id="perfil-titulo"
              title="Mi Perfil"
              subtitle="Edita tus datos y cómo quieres que te conozca la comunidad."
            />
            <dl className="mt-4 space-y-2 rounded-xl border border-surface-200 bg-surface-50 p-4 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-ink-800">Correo</dt>
                <dd className="break-all text-ink-700">{student.email}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-ink-800">Miembro desde</dt>
                <dd className="text-ink-700">{miembroDesde}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-ink-800">RGPD</dt>
                <dd className="text-ink-700">Consentimiento registrado</dd>
              </div>
            </dl>
            <div className="mt-6">
              <ProfileForm student={dashboard.student} />
            </div>
          </section>

          <div className="space-y-10">
            <section id="cursos" aria-labelledby="cursos-titulo" className="scroll-mt-28">
              <SectionTitle
                id="cursos-titulo"
                title="Mis Cursos y Convocatorias"
                subtitle="Rutas de IA y grupos en los que participas."
                action={
                  <Link href="/rutas-ia" className={btnSmall}>
                    Ver rutas
                  </Link>
                }
              />

              {dashboard.courses.length === 0 ? (
                <EmptyState href="/rutas-ia" label="Explorar las rutas IA">
                  Todavía no estás matriculado en ninguna ruta. Cuando Webycia OS te asigne un
                  grupo, aparecerá aquí con su progreso.
                </EmptyState>
              ) : (
                <ul className="mt-4 space-y-3">
                  {dashboard.courses.map((curso) => {
                    const titulo = routeTitle.get(curso.routeSlug) ?? curso.routeSlug;
                    return (
                      <li key={curso.id} className={`${card} p-5`}>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-lg font-semibold text-ink-900">
                              {titulo}
                            </h3>
                            {curso.groupName ? (
                              <p className="mt-1 text-sm text-ink-700">
                                Grupo: {curso.groupName}
                              </p>
                            ) : null}
                          </div>
                          <span className={badgeAccent}>
                            {ESTADOS[curso.status] ?? curso.status}
                          </span>
                        </div>
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs font-semibold text-ink-700">
                            <span>Progreso</span>
                            <span>{curso.progress}%</span>
                          </div>
                          <div
                            role="progressbar"
                            aria-valuenow={curso.progress}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Progreso en ${titulo}`}
                            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface-100"
                          >
                            <div
                              className="h-full rounded-full bg-accent-500"
                              style={{ width: `${curso.progress}%` }}
                            />
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section id="eventos" aria-labelledby="eventos-titulo" className="scroll-mt-28">
              <SectionTitle
                id="eventos-titulo"
                title="Mis Eventos"
                subtitle="Meetups y talleres a los que te has apuntado."
                action={
                  <Link href="/eventos" className={btnSmall}>
                    Ver agenda
                  </Link>
                }
              />

              {dashboard.events.length === 0 ? (
                <EmptyState href="/eventos" label="Apuntarme a un evento">
                  Aún no te has apuntado a ningún encuentro. Con tu sesión iniciada, la
                  inscripción en la agenda es de un clic.
                </EmptyState>
              ) : (
                <ul className="mt-4 space-y-3">
                  {dashboard.events.map((inscripcion) => {
                    const evento = eventById.get(inscripcion.eventoId);
                    return (
                      <li key={inscripcion.id} className={`${card} flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between`}>
                        <div>
                          <h3 className="font-display text-base font-semibold text-ink-900">
                            {evento?.titulo ?? "Evento no disponible"}
                          </h3>
                          <p className="mt-1 text-sm text-ink-700">
                            {evento
                              ? `${formatFecha(evento.fecha)} · ${evento.hora} h · ${evento.lugar}`
                              : "El evento ya no está publicado en la agenda."}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={badgeCobalt}>
                            {ESTADOS[inscripcion.status] ?? inscripcion.status}
                          </span>
                          {evento ? (
                            <Link href={`/eventos#${evento.id}`} className={btnSmall}>
                              Ver detalle
                            </Link>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section
              id="candidaturas"
              aria-labelledby="candidaturas-titulo"
              className="scroll-mt-28"
            >
              <SectionTitle
                id="candidaturas-titulo"
                title="Mis Candidaturas"
                subtitle="Ofertas de prácticas y empleo junior a las que has aplicado."
                action={
                  <Link href="/ofertas" className={btnSmall}>
                    Ver ofertas
                  </Link>
                }
              />

              {dashboard.applications.length === 0 ? (
                <EmptyState href="/ofertas" label="Ver la bolsa de talento">
                  Ninguna candidatura todavía. Aplica desde la bolsa y podrás seguir aquí su
                  estado sin buscar en el correo.
                </EmptyState>
              ) : (
                <ul className="mt-4 space-y-3">
                  {dashboard.applications.map((candidatura) => {
                    const oferta = offerById.get(candidatura.ofertaId);
                    return (
                      <li key={candidatura.id} className={`${card} flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between`}>
                        <div>
                          <h3 className="font-display text-base font-semibold text-ink-900">
                            {oferta?.titulo ?? "Oferta no disponible"}
                          </h3>
                          <p className="mt-1 text-sm text-ink-700">
                            {oferta
                              ? `${oferta.empresa} · ${oferta.municipio} · ${oferta.modalidad}`
                              : "La oferta ya no está publicada."}
                          </p>
                          <p className="mt-1 text-xs text-ink-600">
                            Enviada el {formatFecha(candidatura.createdAt.slice(0, 10))}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={badgeSlate}>
                            {ESTADOS[candidatura.status] ?? candidatura.status}
                          </span>
                          {oferta ? (
                            <Link href={`/ofertas#${oferta.id}`} className={btnSmall}>
                              Ver oferta
                            </Link>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section id="diplomas" aria-labelledby="diplomas-titulo" className="scroll-mt-28">
              <SectionTitle
                id="diplomas-titulo"
                title="Mis Diplomas"
                subtitle="Certificados verificables emitidos por Webycia OS."
              />

              {dashboard.diplomas.length === 0 ? (
                <EmptyState>
                  Cuando completes una ruta, Webycia OS emitirá tu primer diploma con un código
                  verificable (formato FYC-2026-XXXX). Aparecerá aquí automáticamente.
                </EmptyState>
              ) : (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {dashboard.diplomas.map((diploma) => (
                    <li key={diploma.id} className={`${card} flex flex-col justify-between p-5`}>
                      <div>
                        <span className={badgeAccent}>{diploma.code}</span>
                        <h3 className="mt-3 font-display text-base font-semibold leading-snug text-ink-900">
                          {diploma.title}
                        </h3>
                        <p className="mt-1 text-sm text-ink-700">
                          {formatFecha(diploma.issuedAt)} · {diploma.hours} h · {diploma.level}
                        </p>
                      </div>
                      <Link
                        href={`/mi-campus/diplomas/${diploma.code}`}
                        className={`${btnSecondary} mt-4 w-full`}
                      >
                        Ver e imprimir
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section
              aria-labelledby="siguiente-titulo"
              className="overflow-hidden rounded-3xl bg-ink-900 p-6 text-white sm:p-8"
            >
              <h2 id="siguiente-titulo" className="font-display text-xl font-semibold">
                ¿Siguiente paso?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Apúntate a un meetup, revisa tu portfolio con la comunidad o abre una candidatura.
                Todo queda registrado en este campus.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/eventos" className={btnPrimary}>
                  Ver próximos eventos
                </Link>
                <Link
                  href="/comunidad"
                  className="inline-flex min-h-11 items-center rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Entrar al foro
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
