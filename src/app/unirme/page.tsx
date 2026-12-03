import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/AuthForm";
import { getSessionStudent } from "@/lib/student-session";
import { AREAS_INTERES, MUNICIPIOS_ALUMNO } from "@/lib/student-types";
import { card, eyebrow } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Unirme gratis a la comunidad",
  description:
    "Crea tu cuenta gratuita en Formación&cia: rutas de IA, eventos, candidaturas y diplomas verificables en tu campus privado.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/unirme" },
};

export const dynamic = "force-dynamic";

export default async function UnirmePage() {
  const student = await getSessionStudent();
  if (student) redirect("/mi-campus");

  return (
    <div className="shell py-12 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div className="max-w-xl">
          <p className={eyebrow}>Alta gratuita</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink-900 sm:text-4xl">
            Únete gratis y entra a Mi Campus
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-700">
            Sin cuotas, sin letra pequeña y sin promesas de empleo. Una cuenta para seguir tu
            progreso, apuntarte a los encuentros de la sierra y tener tus diplomas a mano.
          </p>

          <dl className="mt-6 space-y-3 text-sm">
            <div>
              <dt className="font-semibold text-ink-900">Municipios</dt>
              <dd className="text-ink-700">{MUNICIPIOS_ALUMNO.join(" · ")}</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink-900">Áreas de interés</dt>
              <dd className="text-ink-700">{AREAS_INTERES.join(" · ")}</dd>
            </div>
          </dl>

          <p className="mt-6 text-sm text-ink-700">
            Al crear la cuenta apareces al instante en Webycia OS, el panel con el que el equipo
            gestiona rutas, eventos y diplomas. Puedes editar o eliminar tus datos cuando quieras.
          </p>

          <p className="mt-4 text-sm text-ink-600">
            ¿Ya tienes cuenta?{" "}
            <Link href="/entrar" className="font-semibold text-accent-700 underline underline-offset-2">
              Entrar a Mi Campus
            </Link>
            .
          </p>
        </div>

        <div className={`${card} p-6 sm:p-8`}>
          <h2 className="font-display text-2xl font-semibold text-ink-900">Crear mi cuenta</h2>
          <p className="mt-1 text-sm text-ink-700">
            Los campos con <span aria-hidden="true">*</span> son obligatorios.
          </p>
          <div className="mt-6">
            <AuthForm mode="register" />
          </div>
        </div>
      </div>
    </div>
  );
}
