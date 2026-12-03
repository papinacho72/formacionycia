"use client";

import Link from "next/link";

import { btnPrimary, btnSecondary } from "@/lib/styles";

export function DiplomaActions() {
  return (
    <div className="flex flex-wrap gap-3 print:hidden">
      <button type="button" onClick={() => window.print()} className={btnPrimary}>
        Imprimir o guardar PDF
      </button>
      <Link href="/mi-campus#diplomas" className={btnSecondary}>
        Volver a Mis Diplomas
      </Link>
    </div>
  );
}
