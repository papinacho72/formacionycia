"use client";

import { openConsentSettings } from "@/lib/consent-store";

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={openConsentSettings}>
      Preferencias de cookies
    </button>
  );
}
