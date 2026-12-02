"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/site";
import { btnPrimary } from "@/lib/styles";
import { Logo } from "./Logo";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function isActive(href: string): boolean {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-surface-200/80 bg-surface-50/90 backdrop-blur-md">
      <div className="shell flex h-[4.6rem] items-center justify-between gap-4">
        <Link href="/" className="rounded-lg">
          <Logo />
          <span className="sr-only">Ir a la portada</span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-full px-3 py-2 text-[0.84rem] font-medium transition-colors ${
                      active
                        ? "bg-ink-900 text-surface-50"
                        : "text-ink-700 hover:bg-surface-100 hover:text-ink-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          <Link href="/comunidad" className="rounded-full px-3 py-2 text-sm font-semibold text-ink-800 transition-colors hover:text-accent-700">
            Entrar
          </Link>
          <Link href="/comunidad#unirse" className={btnPrimary}>
            Unirme gratis a la comunidad
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-xl border border-surface-300 bg-white text-ink-800 xl:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {open ? (
        <div id="menu-movil" className="border-t border-surface-200 bg-surface-50 xl:hidden">
          <nav aria-label="Navegación móvil" className="shell py-4">
            <ul className="flex flex-col gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`block rounded-xl px-3 py-3 text-base font-medium ${
                      isActive(item.href)
                        ? "bg-ink-900 text-surface-50"
                        : "text-ink-800 hover:bg-surface-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/comunidad#unirse"
              onClick={() => setOpen(false)}
              className={`${btnPrimary} mt-4 w-full`}
            >
              Unirme gratis a la comunidad
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
