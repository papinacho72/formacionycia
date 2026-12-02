"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let listening = false;

function notify(): void {
  for (const listener of listeners) listener();
}

function onHashChange(): void {
  notify();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!listening && typeof window !== "undefined") {
    window.addEventListener("hashchange", onHashChange);
    listening = true;
  }
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): string {
  return typeof window === "undefined" ? "" : window.location.hash.replace(/^#/, "");
}

function getServerSnapshot(): string {
  return "";
}

/**
 * Reads the URL hash as external state (no setState-in-effect), so deep links
 * such as /ofertas#id can open a detail dialog after hydration without
 * mismatching the server HTML.
 */
export function useHash(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Replaces the hash and notifies subscribers without adding history entries. */
export function navigateHash(hash: string): void {
  if (typeof window === "undefined") return;
  const clean = hash.replace(/^#/, "");
  const base = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(null, "", clean ? `${base}#${clean}` : base);
  notify();
}
