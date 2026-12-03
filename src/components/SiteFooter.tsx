import Link from "next/link";

import { CONTACT, ECOSYSTEM, NAV, SITE } from "@/lib/site";
import { CookieSettingsButton } from "./CookieSettingsButton";
import { ObfuscatedEmail } from "./ObfuscatedEmail";

const LEGAL = [
  { href: "/legal/aviso-legal", label: "Aviso legal" },
  { href: "/legal/privacidad", label: "Privacidad" },
  { href: "/legal/cookies", label: "Cookies" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink-950 text-slate-300 print:hidden">
      <div className="shell grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-semibold text-white">
            Formación<span className="text-accent-300">&</span>cia
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
            Comunidad tecnológica gratuita, cantera de talento junior y formación aplicada en
            IA para Valdemorillo y la Sierra Oeste de Madrid.
          </p>
          <p className="mt-5 text-sm text-slate-300">
            Escríbenos:{" "}
            <ObfuscatedEmail
              subject={CONTACT.subjectPrefix}
              className="font-semibold text-accent-200 underline decoration-accent-500/60 underline-offset-4 hover:text-white"
            />
          </p>
          <p className="mt-2 text-xs text-slate-400/80">{CONTACT.responseTime}</p>
        </div>

        <nav aria-label="Pilares de Formación&cia">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-300">
            Explora
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Ecosistema &cia">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-300">
            Ecosistema
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {ECOSYSTEM.map((item) => (
              <li key={item.name}>
                {item.current ? (
                  <span className="text-white" aria-current="page">
                    {item.name} <span className="text-xs text-accent-300">· estás aquí</span>
                  </span>
                ) : (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {item.name}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-300">
            Legal
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {LEGAL.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <CookieSettingsButton className="text-left text-slate-300 transition-colors hover:text-white" />
            </li>
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-slate-400/80">
            Sede en {SITE.locality}, {SITE.region}. Proyecto del ecosistema Web&cia ·
            Design&cia · Formación&cia.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="shell flex flex-col gap-2 py-6 text-xs text-slate-400/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.legalName}. Todos los derechos reservados.
          </p>
          <p>Hecho con cuidado en la Sierra Oeste de Madrid.</p>
        </div>
      </div>
    </footer>
  );
}
