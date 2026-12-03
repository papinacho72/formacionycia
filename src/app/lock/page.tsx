import type { Metadata } from "next";

import { LockScreen } from "@/components/LockScreen";

export const metadata: Metadata = {
  title: "En construcción · Acceso privado",
  description:
    "Formación&cia está en construcción. Acceso privado reservado al equipo, centros formativos y empresas aliadas.",
  robots: { index: false, follow: false },
};

export default async function LockPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const next = Array.isArray(params.next) ? params.next[0] : params.next;

  return <LockScreen next={next} />;
}
