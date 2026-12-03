import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { FichaAsociadoForm } from "@/components/portal-asociado/FichaAsociadoForm";
import { OfferManager } from "@/components/portal-asociado/OfferManager";
import {
  ALUMNO_ESTADO_LABEL,
  CONVENIO_LABEL,
  FORMACION_ESTADO_LABEL,
  associateDisplayName,
} from "@/lib/associate-types";
import { getSessionAssociate } from "@/lib/associate-session";
import { getAssociateDashboard, groupCandidates } from "@/lib/associate-store";
import { formatFecha } from "@/lib/format";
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
  title: "Portal Asociado",
  description:
    "Área privada de Empresas & Centros Asociados de Formación&cia: ficha de entidad, convenio, ofertas, candidatos, alumnos en prácticas y formación FUNDAE.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/portal-asociado" },
};

export const dynamic = "force-dynamic";

const SECCIONES = [
  { href: "#ficha", label: "Ficha de entidad" },
  { href: "#ofertas", label: "Mis ofertas" },
  { href: "#alumnos", label: "Alumnos y FUNDAE" },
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

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 rounded-2xl border border-dashed border-surface-300 bg-white p-6 text-sm leading-relaxed text-ink-700">
      {children}
    </div>
  );
}

export default async function PortalAsociadoPage() {
  const associate = await getSessionAssociate();
  if (!associate) redirect("/entrar?rol=empresa&next=/portal-asociado");

  const dashboard = await getAssociateDashboard(associate);
  const candidatesByOffer = Object.fromEntries(groupCandidates(dashboard.candidates));
  const published = dashboard.offers.filter((offer) => offer.estado === "published").length;
  const convenioActive = associate.convenioStatus === "active";
  const totalHorasFundae = dashboard.trainings.reduce((total, item) => total + item.hours, 0);

  const stats = [
    { label: "Ofertas", value: dashboard.offers.length },
    { label: "Candidaturas", value: dashboard.candidates.length },
    { label: "Alumnos", value: dashboard.trainees.length },
    { label: "Formaciones", value: dashboard.trainings.length },
  ];

  return (
    <>
      <section className="bg-ink-900 text-white">
        <div className="shell py-10 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-300">
            Portal Asociado · Empresas &amp; Centros
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">
            {associateDisplayName(associate)}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Vuestra área privada como Entidad Asociada: ficha corporativa, convenio, vacantes con
            sus candidatos y seguimiento de alumnos en prácticas y formación bonificada FUNDAE.
          </p>

          <ul className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-slate-200">
            <li className="rounded-full border border-white/20 px-3 py-1.5">
              {associate.tipoEntidad}
            </li>
            <li className="rounded-full border border-white/20 px-3 py-1.5">
              {associate.municipio}
            </li>
            <li className="rounded-full border border-accent-300/60 bg-white/10 px-3 py-1.5 text-accent-100">
              {CONVENIO_LABEL[associate.convenioStatus]}
            </li>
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
        <nav aria-label="Secciones del portal asociado" className="flex flex-wrap gap-2">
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
            id="ficha"
            aria-labelledby="ficha-titulo"
            className={`${card} scroll-mt-28 p-6 sm:p-7 lg:sticky lg:top-24`}
          >
            <SectionTitle
              id="ficha-titulo"
              title="Ficha de Entidad Asociada"
              subtitle="Datos corporativos, sede, aulas y estado del convenio."
            />

            <div
              className={`mt-4 rounded-xl border p-4 text-sm ${
                convenioActive
                  ? "border-cobalt-200 bg-cobalt-50 text-cobalt-800"
                  : "border-accent-200 bg-accent-50 text-accent-900"
              }`}
            >
              <p className="font-semibold">{CONVENIO_LABEL[associate.convenioStatus]}</p>
              <p className="mt-1 text-xs leading-relaxed">
                {convenioActive
                  ? "Convenio validado por Webycia OS en Empresas & Convenios FUNDAE. Ya puedes publicar vacantes y gestionar formación bonificada."
                  : "Hemos enviado el alta a Webycia OS. Mientras se valida puedes completar la ficha y preparar vacantes en borrador o revisión."}
              </p>
            </div>

            <dl className="mt-4 space-y-2 rounded-xl border border-surface-200 bg-surface-50 p-4 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-ink-800">CIF/NIF</dt>
                <dd className="text-ink-700">{associate.cif}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-ink-800">Correo</dt>
                <dd className="break-all text-ink-700">{associate.email}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-ink-800">Contacto</dt>
                <dd className="text-ink-700">{associate.personaContacto}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-ink-800">Sede</dt>
                <dd className="text-ink-700">{associate.sede || "Sin dirección todavía"}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-ink-800">Aulas / puestos</dt>
                <dd className="text-ink-700">{associate.aulas}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-ink-800">Alta</dt>
                <dd className="text-ink-700">{formatFecha(associate.createdAt.slice(0, 10))}</dd>
              </div>
            </dl>

            <div className="mt-6">
              <h3 className="font-display text-lg font-semibold text-ink-900">
                Editar datos de la entidad
              </h3>
              <div className="mt-4">
                <FichaAsociadoForm associate={dashboard.associate} />
              </div>
            </div>
          </section>

          <div className="space-y-10">
            <section id="ofertas" aria-labelledby="ofertas-titulo" className="scroll-mt-28">
              <SectionTitle
                id="ofertas-titulo"
                title="Mis Ofertas de Prácticas y Empleo"
                subtitle={`Gestiona tus vacantes y revisa candidatos. ${published} publicada${
                  published === 1 ? "" : "s"
                } en la bolsa.`}
                action={
                  <Link href="/ofertas" className={btnSmall}>
                    Ver /ofertas
                  </Link>
                }
              />
              <div className="mt-4">
                <OfferManager
                  offers={dashboard.offers}
                  candidatesByOffer={candidatesByOffer}
                  convenioActive={convenioActive}
                />
              </div>
            </section>

            <section id="alumnos" aria-labelledby="alumnos-titulo" className="scroll-mt-28">
              <SectionTitle
                id="alumnos-titulo"
                title="Mis Alumnos en Prácticas y Cursos FUNDAE"
                subtitle="Seguimiento de alumnos asignados en convenio y estado de formaciones bonificadas."
                action={
                  <span className={badgeCobalt}>
                    {totalHorasFundae} h bonificables
                  </span>
                }
              />

              <div className="mt-4 grid gap-5 lg:grid-cols-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-ink-900">
                    Alumnos en convenio
                  </h3>
                  {dashboard.trainees.length === 0 ? (
                    <EmptyState>
                      Cuando Webycia OS asigne alumnado en convenio de prácticas o formación
                      FUNDAE, aparecerá aquí con su progreso y tutor.
                    </EmptyState>
                  ) : (
                    <ul className="mt-3 space-y-3">
                      {dashboard.trainees.map((trainee) => (
                        <li key={trainee.id} className={`${card} p-4`}>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-ink-900">{trainee.studentName}</p>
                              <p className="mt-0.5 break-all text-xs text-ink-600">
                                {trainee.studentEmail}
                              </p>
                            </div>
                            <span className={badgeAccent}>
                              {ALUMNO_ESTADO_LABEL[trainee.status]}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-ink-700">
                            {trainee.programa}
                            {trainee.groupName ? ` · ${trainee.groupName}` : ""}
                            {trainee.hours ? ` · ${trainee.hours} h` : ""}
                          </p>
                          {trainee.tutor ? (
                            <p className="mt-1 text-xs text-ink-600">Tutor: {trainee.tutor}</p>
                          ) : null}
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-xs font-semibold text-ink-700">
                              <span>Progreso</span>
                              <span>{trainee.progress}%</span>
                            </div>
                            <div
                              role="progressbar"
                              aria-valuenow={trainee.progress}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label={`Progreso de ${trainee.studentName}`}
                              className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-100"
                            >
                              <div
                                className="h-full rounded-full bg-accent-500"
                                style={{ width: `${trainee.progress}%` }}
                              />
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <h3 className="font-display text-base font-semibold text-ink-900">
                    Formaciones FUNDAE
                  </h3>
                  {dashboard.trainings.length === 0 ? (
                    <EmptyState>
                      Las formaciones bonificadas contratadas con Formación&amp;cia se
                      sincronizan desde Webycia OS con su grupo, horas y participantes.
                    </EmptyState>
                  ) : (
                    <ul className="mt-3 space-y-3">
                      {dashboard.trainings.map((training) => (
                        <li key={training.id} className={`${card} p-4`}>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <p className="font-semibold text-ink-900">{training.title}</p>
                            <span className={badgeSlate}>
                              {FORMACION_ESTADO_LABEL[training.status]}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-ink-700">
                            {training.groupName ? `${training.groupName} · ` : ""}
                            {training.hours} h · {training.participants} participantes
                          </p>
                          <p className="mt-1 text-xs text-ink-600">
                            {training.bonified
                              ? "Bonificada por FUNDAE"
                              : "No bonificada"}
                            {training.startDate ? ` · ${formatFecha(training.startDate)}` : ""}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>

            <section
              aria-labelledby="siguiente-titulo"
              className="overflow-hidden rounded-3xl bg-ink-900 p-6 text-white sm:p-8"
            >
              <h2 id="siguiente-titulo" className="font-display text-xl font-semibold">
                ¿Necesitas validar el convenio?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Escríbenos si tu convenio sigue en validación o quieres contratar un grupo de
                formación bonificable. También puedes actualizar la ficha y dejar las vacantes
                preparadas mientras tanto.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/empresas-alianzas#contacto" className={btnPrimary}>
                  Hablar con el equipo
                </Link>
                <Link href="/empresas-alianzas#fundae" className={btnSecondary}>
                  Ver formación FUNDAE
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
