import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { DiplomaActions } from "@/components/campus/DiplomaActions";
import { formatFecha } from "@/lib/format";
import { getSessionStudent } from "@/lib/student-session";
import { findStudentDiploma } from "@/lib/student-store";

export const metadata: Metadata = {
  title: "Diploma verificable",
  description: "Certificado verificable emitido por Webycia OS para un alumno de Formación&cia.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ code: string }>;
}

export default async function DiplomaPage({ params }: Props) {
  const student = await getSessionStudent();
  if (!student) redirect("/entrar?next=/mi-campus");

  const { code } = await params;
  const diploma = await findStudentDiploma(student.id, code);
  if (!diploma) notFound();

  return (
    <div className="shell py-10 print:max-w-none print:py-0">
      <div className="mx-auto max-w-3xl">
        <DiplomaActions />

        <article className="mt-6 rounded-lg border-4 border-double border-ink-900 bg-white p-8 shadow-card sm:p-12 print:mt-0 print:border-2 print:shadow-none">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.24em] text-ink-600">
            Formación&cia · Web&cia · Design&cia
          </p>
          <h1 className="mt-6 text-center font-display text-2xl font-semibold leading-tight text-ink-900 sm:text-3xl">
            Diploma de aprovechamiento
          </h1>
          <p className="mt-6 text-center text-sm text-ink-600">Se certifica que</p>
          <p className="mt-2 text-center font-display text-3xl font-semibold text-ink-900">
            {student.fullName}
          </p>
          <p className="mt-6 text-center text-sm text-ink-600">ha completado</p>
          <p className="mt-2 text-center font-display text-xl font-semibold leading-snug text-ink-900">
            {diploma.title}
          </p>

          <dl className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-4 text-center text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">Nivel</dt>
              <dd className="mt-1 text-ink-800">{diploma.level}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">Horas</dt>
              <dd className="mt-1 text-ink-800">{diploma.hours} h</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">Fecha</dt>
              <dd className="mt-1 text-ink-800">{formatFecha(diploma.issuedAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                Código verificable
              </dt>
              <dd className="mt-1 font-mono text-ink-900">{diploma.code}</dd>
            </div>
          </dl>

          <div className="mt-10 border-t border-surface-200 pt-6 text-center text-xs leading-relaxed text-ink-600">
            <p>
              Emitido por {diploma.issuedBy}. Código {diploma.code} registrado en Webycia OS;
              cualquier empleador puede verificar su validez con el equipo de Formación&cia.
            </p>
            <p className="mt-2">
              Documento generado desde formacionycia.com · Formación aplicada en IA de la Sierra
              Oeste de Madrid.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
