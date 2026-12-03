"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  className?: string;
}

export function LogoutButton({ className }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);
    try {
      await fetch("/api/alumnos/logout", { method: "POST" });
    } finally {
      router.push("/");
      router.refresh();
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={onClick} disabled={busy} className={className}>
      {busy ? "Cerrando…" : "Cerrar sesión"}
    </button>
  );
}
