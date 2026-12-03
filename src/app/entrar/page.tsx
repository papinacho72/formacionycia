import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AsociadoAuthForm } from "@/components/auth/AsociadoAuthForm";
import { AuthForm } from "@/components/auth/AuthForm";
import { getSessionAssociate } from "@/lib/associate-session";
import { getSessionStudent } from "@/lib/student-session";
import { card, eyebrow } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Entrar a tu área privada",
  description:
    "Accede a tu área privada de Formación&cia: Mi Campus para alumnos y Portal Asociado para empresas y centros.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/entrar" },
};

export const dynamic = "force-dynamic";

type Rol = "alumno" | "empresa";

interface Props {
  searchParams: Promise<{ next?: string; rol?: string }>;
}

const CONTENIDO: Record<
  Rol,
  { eyebrow: string; title: string; description: string; bullets: string[]; ctaHref: string; ctaLabel: string; ctaText: string }
> = {
  alumno: {
    eyebrow: "Mi Campus · Alumnos",
    title: "Tu carrera tech, en un solo sitio",
    description:
      "Entra para ver tus rutas y su progreso, los eventos a los que te has apuntado, tus candidaturas y los diplomas verificables que emite Webycia OS.",
    bullets: [
      "Inscripción en un clic a los meetups de la Sierra Oeste.",
      "Seguimiento real de tus candidaturas, sin correos perdidos.",
      "Diplomas con código FYC-2026-XXXX listos para imprimir o guardar en PDF.",
    ],
    ctaHref: "/unirme",
    ctaLabel: "Únete gratis a la comunidad",
    ctaText: "¿Aún no tienes cuenta?",
  },
  empresa: {
    eyebrow: "Portal Asociado · Empresas y centros",
    title: "Vuestro convenio, vuestras vacantes y vuestros alumnos",
    description:
      "Área privada para Entidades Asociadas: ficha corporativa, estado del convenio, ofertas con candidatos y seguimiento de prácticas y formación FUNDAE.",
    bullets: [
      "Publica vacantes que pasan a revisión y aparecen en la bolsa de empleo.",
      "Consulta los candidatos postulados con sus datos de contacto.",
      "Sigue alumnos en convenio y formaciones bonificadas contratadas.",
    ],
    ctaHref: "/empresas-alianzas#alta-asociado",
    ctaLabel: "Solicitar alta como entidad",
    ctaText: "¿Todavía no sois entidad asociada?",
  },
};

function safeNext(raw: string | undefined, fallback: string): string {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : fallback;
}

export default async function EntrarPage({ searchParams }: Props) {
  const [student, associate] = await Promise.all([getSessionStudent(), getSessionAssociate()]);
  if (student) redirect("/mi-campus");
  if (associate) redirect("/portal-asociado");

  const params = await searchParams;
  const rol: Rol = params.rol === "empresa" ? "empresa" : "alumno";
  const contenido = CONTENIDO[rol];
  const nextPath = safeNext(
    typeof params.next === "string" ? params.next : undefined,
    rol === "empresa" ? "/portal-asociado" : "/mi-campus",
  );

  return (
    <div className="shell py-12 sm:py-20">
      <div className="mb-8 inline-flex rounded-full border border-surface-300 bg-white p-1">
        <Link
          href="/entrar?rol=alumno"
          aria-current={rol === "alumno" ? "page" : undefined}
          className={`inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
            rol === "alumno" ? "bg-ink-900 text-white" : "text-ink-700 hover:text-ink-900"
          }`}
        >
          Alumno / Participante
        </Link>
        <Link
          href="/entrar?rol=empresa"
          aria-current={rol === "empresa" ? "page" : undefined}
          className={`inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
            rol === "empresa" ? "bg-ink-900 text-white" : "text-ink-700 hover:text-ink-900"
          }`}
        >
          Empresa / Centro Asociado
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="max-w-xl">
          <p className={eyebrow}>{contenido.eyebrow}</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink-900 sm:text-4xl">
            {contenido.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-700">{contenido.description}</p>
          <ul className="mt-6 space-y-3 text-sm text-ink-700">
            {contenido.bullets.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-accent-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink-600">
            {contenido.ctaText}{" "}
            <Link
              href={contenido.ctaHref}
              className="font-semibold text-accent-700 underline underline-offset-2"
            >
              {contenido.ctaLabel}
            </Link>
            .
          </p>
        </div>

        <div className={`${card} p-6 sm:p-8`}>
          <h2 className="font-display text-2xl font-semibold text-ink-900">
            {rol === "empresa" ? "Entrar como entidad" : "Entrar"}
          </h2>
          <p className="mt-1 text-sm text-ink-700">
            {rol === "empresa"
              ? "Usa el correo corporativo con el que solicitaste el alta."
              : "Usa el correo con el que te diste de alta."}
          </p>
          <div className="mt-6">
            {rol === "empresa" ? (
              <AsociadoAuthForm nextPath={nextPath} />
            ) : (
              <AuthForm mode="login" nextPath={nextPath} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
