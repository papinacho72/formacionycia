"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { LogoutButton } from "@/components/auth/LogoutButton";
import { NAV } from "@/lib/site";
import { firstName } from "@/lib/student-types";
import { btnPrimary } from "@/lib/styles";
import { Logo } from "./Logo";

interface Props {
  studentName?: string | null;
  associateName?: string | null;
}

export function SiteHeader({ studentName = null, associateName = null }: Props) {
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

  const accountLinks = studentName ? (
    <>
      <span className="max-w-[11rem] truncate text-sm font-semibold text-ink-800">
        Hola, {firstName(studentName)}
      </span>
      <Link
        href="/mi-campus"
        className="inline-flex min-h-9 items-center rounded-full bg-ink-900 px-3.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
      >
        Mi Campus
      </Link>
      <LogoutButton className="rounded-full px-3 py-2 text-sm font-semibold text-ink-600 transition-colors hover:text-accent-700" />
    </>
  ) : associateName ? (
    <>
      <span className="max-w-[11rem] truncate text-sm font-semibold text-ink-800">
        {associateName}
      </span>
      <Link
        href="/portal-asociado"
        className="inline-flex min-h-9 items-center rounded-full bg-ink-900 px-3.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
      >
        Portal asociado
      </Link>
      <LogoutButton
        endpoint="/api/asociados/logout"
        className="rounded-full px-3 py-2 text-sm font-semibold text-ink-600 transition-colors hover:text-accent-700"
      />
    </>
  ) : (
    <>
      <Link
        href="/entrar?rol=empresa"
        className="rounded-full px-3 py-2 text-sm font-semibold text-ink-700 transition-colors hover:text-accent-700"
      >
        Empresas
      </Link>
      <Link
        href="/entrar"
        className="rounded-full px-3 py-2 text-sm font-semibold text-ink-800 transition-colors hover:text-accent-700"
      >
        Entrar
      </Link>
      <Link href="/unirme" className={btnPrimary}>
        Unirme gratis a la comunidad
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-surface-200/80 bg-surface-50/90 backdrop-blur-md print:hidden">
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

        <div className="hidden items-center gap-2 xl:flex">{accountLinks}</div>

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

            {studentName ? (
              <div className="mt-4 space-y-2 border-t border-surface-200 pt-4">
                <p className="px-3 text-sm font-semibold text-ink-800">
                  Hola, {firstName(studentName)}
                </p>
                <Link
                  href="/mi-campus"
                  onClick={() => setOpen(false)}
                  className="block rounded-xl bg-ink-900 px-3 py-3 text-base font-semibold text-white"
                >
                  Mi Campus
                </Link>
                <LogoutButton className="block w-full rounded-xl px-3 py-3 text-left text-base font-medium text-ink-800 hover:bg-surface-100" />
              </div>
            ) : associateName ? (
              <div className="mt-4 space-y-2 border-t border-surface-200 pt-4">
                <p className="px-3 text-sm font-semibold text-ink-800">{associateName}</p>
                <Link
                  href="/portal-asociado"
                  onClick={() => setOpen(false)}
                  className="block rounded-xl bg-ink-900 px-3 py-3 text-base font-semibold text-white"
                >
                  Portal asociado
                </Link>
                <LogoutButton
                  endpoint="/api/asociados/logout"
                  className="block w-full rounded-xl px-3 py-3 text-left text-base font-medium text-ink-800 hover:bg-surface-100"
                />
              </div>
            ) : (
              <div className="mt-4 space-y-2 border-t border-surface-200 pt-4">
                <Link
                  href="/entrar"
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-3 text-base font-medium text-ink-800 hover:bg-surface-100"
                >
                  Entrar
                </Link>
                <Link
                  href="/entrar?rol=empresa"
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-3 text-base font-medium text-ink-800 hover:bg-surface-100"
                >
                  Portal empresas y centros
                </Link>
                <Link
                  href="/unirme"
                  onClick={() => setOpen(false)}
                  className={`${btnPrimary} w-full`}
                >
                  Unirme gratis a la comunidad
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
