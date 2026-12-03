"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  className?: string;
  endpoint?: string;
  redirectTo?: string;
}

export function LogoutButton({
  className,
  endpoint = "/api/alumnos/logout",
  redirectTo = "/",
}: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);
    try {
      await fetch(endpoint, { method: "POST" });
    } finally {
      router.push(redirectTo);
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
