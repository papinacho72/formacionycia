import Link from "next/link";
import type { ReactNode } from "react";

import type { FaqItem, Metrica, Testimonio } from "@/lib/types";
import { eyebrow as eyebrowClass } from "@/lib/styles";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-ink-950 text-white">
      <div aria-hidden="true" className="absolute inset-0 hero-grid opacity-90" />
      <div className="shell relative py-14 sm:py-20">
        <p className="eyebrow-line text-xs font-semibold uppercase tracking-[0.2em] text-accent-300">
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-3xl font-semibold leading-[1.08] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          {description}
        </p>
        {children ? <div className="mt-7">{children}</div> : null}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "left" | "center";
}) {
  const centered = align === "center";
  return (
    <div
      className={`flex flex-col gap-4 sm:flex-row sm:items-end ${
        centered ? "sm:flex-col sm:items-center" : "sm:justify-between"
      }`}
    >
      <div className={centered ? "max-w-2xl text-center" : "max-w-2xl"}>
        {eyebrow ? <p className={eyebrowClass}>{eyebrow}</p> : null}
        <h2 className="mt-2 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-base leading-relaxed text-ink-700">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function MetricGrid({ metricas }: { metricas: readonly Metrica[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-surface-200 bg-surface-200 lg:grid-cols-4">
      {metricas.map((metrica) => (
        <div key={metrica.etiqueta} className="bg-white p-5 sm:p-6">
          <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
            {metrica.etiqueta}
          </dt>
          <dd className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
            {metrica.valor}
          </dd>
          <dd className="mt-2 text-xs leading-relaxed text-ink-600">{metrica.detalle}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TestimonialGrid({ testimonios }: { testimonios: readonly Testimonio[] }) {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {testimonios.map((testimonio) => (
        <li key={testimonio.nombre}>
          <figure className="flex h-full flex-col rounded-2xl border border-surface-200 bg-white p-6 shadow-card">
            <blockquote className="text-[0.98rem] leading-relaxed text-ink-800">
              <p>«{testimonio.cita}»</p>
            </blockquote>
            <figcaption className="mt-5 border-t border-surface-100 pt-4">
              <p className="text-sm font-semibold text-ink-900">
                {testimonio.nombre} · {testimonio.edad} años
              </p>
              <p className="mt-0.5 text-xs text-ink-600">
                {testimonio.municipio} · {testimonio.ruta}
              </p>
              <p className="mt-2 text-xs text-ink-700">
                <span className="font-semibold text-ink-800">Antes:</span> {testimonio.antes}
                <span aria-hidden="true"> → </span>
                <span className="sr-only">Ahora:</span>
                <span className="font-semibold text-accent-700">{testimonio.ahora}</span>
              </p>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

export function FaqSection({
  items,
  title = "Preguntas frecuentes",
  description,
}: {
  items: readonly FaqItem[];
  title?: string;
  description?: string;
}) {
  return (
    <section className="shell py-16 sm:py-20" aria-labelledby="faq-titulo">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 id="faq-titulo" className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-700">{description}</p>
          ) : null}
        </div>
        <div className="divide-y divide-surface-200 rounded-2xl border border-surface-200 bg-white">
          {items.map((item) => (
            <details key={item.pregunta} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-left text-sm font-semibold text-ink-900 focus-visible:outline-accent-600">
                <span>{item.pregunta}</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="size-4 shrink-0 text-accent-700 transition-transform group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M5 7.5l5 5 5-5" />
                </svg>
              </summary>
              <p className="mt-3 pr-6 text-sm leading-relaxed text-ink-700">{item.respuesta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Breadcrumbs({
  items,
}: {
  items: ReadonlyArray<{ name: string; path?: string }>;
}) {
  return (
    <nav aria-label="Migas de pan" className="border-b border-surface-200 bg-white/60">
      <div className="shell">
        <ol className="flex flex-wrap items-center gap-1.5 py-3 text-xs text-ink-600">
          <li>
            <Link href="/" className="hover:text-accent-700 hover:underline">
              Inicio
            </Link>
          </li>
          {items.map((item, index) => (
            <li key={`${item.name}-${index}`} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="text-slate-400">
                /
              </span>
              {item.path ? (
                <Link href={item.path} className="hover:text-accent-700 hover:underline">
                  {item.name}
                </Link>
              ) : (
                <span aria-current="page" className="font-semibold text-ink-800">
                  {item.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

export function CtaBand({
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: {
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className="shell pb-20">
      <div className="relative overflow-hidden rounded-3xl bg-ink-900 px-6 py-12 text-white shadow-float sm:px-12">
        <div aria-hidden="true" className="absolute inset-0 hero-grid opacity-80" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">{title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              {description}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={primaryHref}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent-400 px-6 py-3 text-sm font-semibold text-ink-950 transition-colors hover:bg-accent-300"
            >
              {primaryLabel}
            </Link>
            {secondaryHref && secondaryLabel ? (
              <Link
                href={secondaryHref}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                {secondaryLabel}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
