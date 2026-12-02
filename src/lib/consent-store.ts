"use client";

import { useSyncExternalStore } from "react";

import {
  buildConsent,
  CONSENT_STORAGE_KEY,
  parseConsent,
  serializeConsent,
  type ConsentChoice,
  type ConsentRecord,
} from "@/lib/consent";

const CONSENT_CHANGE_EVENT = "fyc:consent-change";
const SERVER_SNAPSHOT = "__server__";

const listeners = new Set<() => void>();
let listening = false;

function notify(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!listening && typeof window !== "undefined") {
    window.addEventListener(CONSENT_CHANGE_EVENT, notify);
    window.addEventListener("storage", notify);
    listening = true;
  }
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): string {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function getServerSnapshot(): string {
  return SERVER_SNAPSHOT;
}

/**
 * Persists a decision and notifies every subscriber. If storage is blocked
 * (private mode, hardened browsers) the site keeps working; the banner simply
 * reappears on the next visit.
 */
export function saveConsent(choice: ConsentChoice): ConsentRecord | null {
  const record = buildConsent(choice);
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, serializeConsent(record));
  } catch {
    return null;
  }
  notify();
  return record;
}

export function openConsentSettings(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("fyc:open-cookie-settings"));
}

export function readStoredConsent(): ConsentRecord | null {
  if (typeof window === "undefined") return null;
  try {
    return parseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

/**
 * Consent as external state: no setState-in-effect, no server/client markup
 * mismatch. `hydrated` is false for the server snapshot and the hydration
 * pass, so the banner never flashes for visitors who already decided.
 */
export function useStoredConsent(): {
  hydrated: boolean;
  record: ConsentRecord | null;
} {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (raw === SERVER_SNAPSHOT) {
    return { hydrated: false, record: null };
  }
  return { hydrated: true, record: parseConsent(raw || null) };
}
