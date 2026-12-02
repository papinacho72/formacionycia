import type { ReactNode } from "react";

import { Breadcrumbs } from "@/components/sections";
import { ObfuscatedEmail } from "@/components/ObfuscatedEmail";

export function LegalPage({
  title,
  intro,
  updated,
  breadcrumb,
  children,
}: {
  title: string;
  intro: string;
  updated: string;
  breadcrumb: string;
  children: ReactNode;
}) {
  return (
    <>
      <Breadcrumbs items={[{ name: breadcrumb }]} />
      <div className="shell py-12 sm:py-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-700">
            Información legal
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-700">{intro}</p>
          <p className="mt-3 text-xs text-ink-600">Última actualización: {updated}</p>
        </div>

        <article className="prose-legal mt-8">
          {children}
          <hr className="my-8 border-surface-200" />
          <p>
            Para cualquier duda sobre este documento puedes escribir a{" "}
            <ObfuscatedEmail
              subject="Consulta legal Formación&cia"
              className="font-semibold text-accent-700 underline underline-offset-2"
            />
            {" "}o consultar la{" "}
            <a href="/legal/privacidad">política de privacidad</a> y la{" "}
            <a href="/legal/cookies">política de cookies</a>.
          </p>
        </article>
      </div>
    </>
  );
}
