"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  ACCEPT_ALL,
  REJECT_ALL,
  type ConsentChoice,
} from "@/lib/consent";
import { readStoredConsent, saveConsent, useStoredConsent } from "@/lib/consent-store";
import { btnPrimary, btnSecondary } from "@/lib/styles";

type Phase = "hidden" | "config";

const EMPTY_CHOICE: ConsentChoice = {
  analytics: false,
  preferences: false,
  marketing: false,
};

export function CookieConsent() {
  const { hydrated, record } = useStoredConsent();
  const [phase, setPhase] = useState<Phase>("hidden");
  const [choice, setChoice] = useState<ConsentChoice>(EMPTY_CHOICE);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const openSettings = () => {
      const current = readStoredConsent();
      setChoice(
        current
          ? {
              analytics: current.categories.analytics,
              preferences: current.categories.preferences,
              marketing: current.categories.marketing,
            }
          : EMPTY_CHOICE,
      );
      setPhase("config");
    };

    window.addEventListener("fyc:open-cookie-settings", openSettings);
    return () => window.removeEventListener("fyc:open-cookie-settings", openSettings);
  }, []);

  function save(selected: ConsentChoice, message: string) {
    saveConsent(selected);
    setChoice(selected);
    setPhase("hidden");
    setAnnouncement(message);
  }

  const visible = hydrated && (phase === "config" || record === null);

  if (!visible) {
    return (
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    );
  }

  const isConfig = phase === "config";

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] p-3 sm:p-5">
      <section
        aria-labelledby="cmp-title"
        aria-describedby="cmp-desc"
        className="pointer-events-auto mx-auto w-full max-w-3xl rounded-2xl border border-surface-200 bg-white/98 p-5 shadow-float backdrop-blur sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-700 ring-1 ring-accent-200"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z" />
              <path d="M9.5 12l1.8 1.8L15 10" />
            </svg>
          </span>
          <div>
            <h2 id="cmp-title" className="font-display text-lg font-semibold text-ink-900">
              Tu privacidad, sin letra pequeña
            </h2>
            <p id="cmp-desc" className="mt-1 text-sm leading-relaxed text-ink-700">
              Usamos almacenamiento esencial para que la web funcione. La analítica y las
              preferencias solo se activan si las aceptas. Nada no esencial se carga antes de
              tu decisión.{" "}
              <Link href="/legal/cookies" className="font-semibold text-accent-700 underline underline-offset-2">
                Política de cookies
              </Link>
              .
            </p>
          </div>
        </div>

        {isConfig ? (
          <fieldset className="mt-5 rounded-xl border border-surface-200 bg-surface-50 p-4">
            <legend className="px-1 text-sm font-semibold text-ink-900">
              Configura tus preferencias
            </legend>
            <div className="mt-3 space-y-3">
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked
                  disabled
                  className="mt-1 size-4 shrink-0 rounded border-surface-300 accent-accent-600"
                  aria-describedby="cmp-necessary-desc"
                />
                <span>
                  <span className="font-semibold text-ink-900">Esenciales (siempre activas)</span>
                  <span id="cmp-necessary-desc" className="block text-ink-700">
                    Seguridad, sesión y tu propia decisión de consentimiento.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={choice.analytics}
                  onChange={(event) =>
                    setChoice((current) => ({ ...current, analytics: event.target.checked }))
                  }
                  className="mt-1 size-4 shrink-0 rounded border-surface-300 accent-accent-600"
                  aria-describedby="cmp-analytics-desc"
                />
                <span>
                  <span className="font-semibold text-ink-900">Analítica</span>
                  <span id="cmp-analytics-desc" className="block text-ink-700">
                    Medición agregada y anónima de páginas visitadas.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={choice.preferences}
                  onChange={(event) =>
                    setChoice((current) => ({ ...current, preferences: event.target.checked }))
                  }
                  className="mt-1 size-4 shrink-0 rounded border-surface-300 accent-accent-600"
                  aria-describedby="cmp-preferences-desc"
                />
                <span>
                  <span className="font-semibold text-ink-900">Preferencias</span>
                  <span id="cmp-preferences-desc" className="block text-ink-700">
                    Recuerda filtros y ajustes de navegación.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={choice.marketing}
                  onChange={(event) =>
                    setChoice((current) => ({ ...current, marketing: event.target.checked }))
                  }
                  className="mt-1 size-4 shrink-0 rounded border-surface-300 accent-accent-600"
                  aria-describedby="cmp-marketing-desc"
                />
                <span>
                  <span className="font-semibold text-ink-900">Comunicaciones</span>
                  <span id="cmp-marketing-desc" className="block text-ink-700">
                    Medición de campañas de captación de la comunidad. Hoy no hay ninguna activa.
                  </span>
                </span>
              </label>
            </div>
          </fieldset>
        ) : null}

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          {isConfig ? (
            <>
              <button
                type="button"
                className={btnPrimary}
                onClick={() => save(choice, "Preferencias de cookies guardadas.")}
              >
                Guardar selección
              </button>
              <button
                type="button"
                className={btnSecondary}
                onClick={() => save(ACCEPT_ALL, "Has aceptado todas las cookies.")}
              >
                Aceptar todo
              </button>
              <button
                type="button"
                className={btnSecondary}
                onClick={() => save(REJECT_ALL, "Solo cookies esenciales activas.")}
              >
                Rechazar todo
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={btnPrimary}
                onClick={() => save(ACCEPT_ALL, "Has aceptado todas las cookies.")}
              >
                Aceptar todo
              </button>
              <button
                type="button"
                className={btnSecondary}
                onClick={() => save(REJECT_ALL, "Solo cookies esenciales activas.")}
              >
                Solo esenciales
              </button>
              <button
                type="button"
                className={btnSecondary}
                onClick={() => setPhase("config")}
              >
                Configurar
              </button>
            </>
          )}
        </div>

        <p className="mt-3 text-xs text-ink-600">
          Puedes cambiar tu decisión cuando quieras desde el enlace «Preferencias de cookies»
          del pie de página.
        </p>
      </section>
    </div>
  );
}
