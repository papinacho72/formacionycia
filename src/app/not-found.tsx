import Link from "next/link";

import { Icon } from "@/components/icons";
import { btnPrimary, btnSecondary } from "@/lib/styles";

export default function NotFound() {
  return (
    <section className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-6xl font-semibold text-accent-600 sm:text-7xl">404</p>
      <h1 className="mt-4 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
        Esta página no existe (o se mudó de municipio)
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-700">
        El enlace puede estar roto o la oferta ya se ha cerrado. Vuelve a la portada o explora la
        agenda y la bolsa de talento.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className={btnPrimary}>
          Volver a la portada
          <Icon name="arrow" className="size-4" />
        </Link>
        <Link href="/ofertas" className={btnSecondary}>
          Ver ofertas
        </Link>
      </div>
    </section>
  );
}
