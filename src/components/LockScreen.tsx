"use client";

import { useState, type FormEvent } from "react";

import { Icon } from "@/components/icons";
import { btnPrimary, label } from "@/lib/styles";

const lockInput =
  "w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white shadow-sm transition-colors placeholder:text-slate-500 focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent-400/40";

function safeNext(value: string | undefined): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  if (value.includes("\\")) return "/";
  if (value.startsWith("/lock")) return "/";
  return value;
}

export function LockScreen({ next }: { next?: string }) {
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setStatus("error");
        setMessage(
          data.errors?.password ??
            data.errors?._ ??
            "No hemos podido validar la clave. Inténtalo de nuevo.",
        );
        return;
      }

      window.location.assign(safeNext(next));
    } catch {
      setStatus("error");
      setMessage("Fallo de conexión. Inténtalo de nuevo en unos segundos.");
    }
  }

  return (
    <section
      aria-labelledby="lock-titulo"
      className="relative overflow-hidden bg-ink-950 text-white"
    >
      <div aria-hidden="true" className="absolute inset-0 hero-grid opacity-80" />
      <div
        aria-hidden="true"
        className="absolute -left-24 top-1/3 size-72 rounded-full bg-accent-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-20 bottom-0 size-80 rounded-full bg-cobalt-500/20 blur-3xl"
      />

      <div className="shell relative flex min-h-[78vh] items-center justify-center py-16 sm:py-24">
        <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-10">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-accent-400 text-ink-950">
              <Icon name="lock" className="size-5" />
            </span>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-accent-200">
                Formación&cia · En construcción
              </p>
              <p className="text-xs text-slate-400">Acceso privado de equipo y aliados</p>
            </div>
          </div>

          <h1
            id="lock-titulo"
            className="mt-7 font-display text-3xl font-semibold leading-tight sm:text-4xl"
          >
            Estamos preparando la apertura oficial
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            El contenido de <strong className="font-semibold text-white">formacionycia.com</strong>{" "}
            está reservado mientras ultimamos la plataforma. Si formas parte del equipo, de un
            centro formativo o de una empresa aliada, introduce la clave para entrar.
          </p>

          <form onSubmit={onSubmit} noValidate className="mt-7">
            <label className={label} htmlFor="lock-password">
              <span className="text-slate-200">Clave de acceso</span>
            </label>
            <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
              <input
                id="lock-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={status === "error"}
                aria-describedby={message ? "lock-error" : undefined}
                className={`${lockInput} flex-1`}
                placeholder="Clave privada"
              />
              <button
                type="submit"
                disabled={status === "sending"}
                className={`${btnPrimary} shrink-0 justify-center disabled:cursor-not-allowed disabled:opacity-70`}
              >
                {status === "sending" ? "Comprobando…" : "Entrar"}
                <Icon name="arrow" className="size-4" />
              </button>
            </div>
            {message ? (
              <p id="lock-error" role="alert" className="mt-1.5 text-xs font-semibold text-red-300">
                {message}
              </p>
            ) : null}
          </form>

          <p className="mt-6 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-400">
            Acceso restringido. La apertura pública se anunciará en la comunidad y en los canales
            del ecosistema Web&cia · Design&cia · Formación&cia.
          </p>
        </div>
      </div>
    </section>
  );
}
