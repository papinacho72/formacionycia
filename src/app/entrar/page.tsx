import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/AuthForm";
import { getSessionStudent } from "@/lib/student-session";
import { card, eyebrow } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Entrar a Mi Campus",
  description:
    "Accede a tu campus privado de Formación&cia: perfil, rutas, eventos, candidaturas y diplomas verificables.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/entrar" },
};

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ next?: string }>;
}

export default async function EntrarPage({ searchParams }: Props) {
  const student = await getSessionStudent();
  if (student) redirect("/mi-campus");

  const params = await searchParams;
  const rawNext = typeof params.next === "string" ? params.next : "";
  const nextPath =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/mi-campus";

  return (
    <div className="shell py-12 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="max-w-xl">
          <p className={eyebrow}>Mi Campus</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink-900 sm:text-4xl">
            Tu carrera tech, en un solo sitio
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-700">
            Entra para ver tus rutas y su progreso, los eventos a los que te has apuntado,
            tus candidaturas y los diplomas verificables que emite Webycia OS.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-ink-700">
            {[
              "Inscripción en un clic a los meetups de la Sierra Oeste.",
              "Seguimiento real de tus candidaturas, sin correos perdidos.",
              "Diplomas con código FYC-2026-XXXX listos para imprimir o guardar en PDF.",
            ].map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-accent-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink-600">
            ¿Aún no tienes cuenta?{" "}
            <Link href="/unirme" className="font-semibold text-accent-700 underline underline-offset-2">
              Únete gratis a la comunidad
            </Link>
            .
          </p>
        </div>

        <div className={`${card} p-6 sm:p-8`}>
          <h2 className="font-display text-2xl font-semibold text-ink-900">Entrar</h2>
          <p className="mt-1 text-sm text-ink-700">
            Usa el correo con el que te diste de alta.
          </p>
          <div className="mt-6">
            <AuthForm mode="login" nextPath={nextPath} />
          </div>
        </div>
      </div>
    </div>
  );
}
