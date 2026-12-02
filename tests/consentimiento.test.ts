import { describe, expect, it } from "vitest";

import {
  ACCEPT_ALL,
  buildConsent,
  canLoadAnalytics,
  CONSENT_STORAGE_KEY,
  CONSENT_VERSION,
  hasConsentFor,
  parseConsent,
  readConsentFromStorage,
  REJECT_ALL,
  serializeConsent,
} from "@/lib/consent";

describe("consentimiento de cookies", () => {
  it("siempre marca las cookies esenciales como activas", () => {
    const rejected = buildConsent(REJECT_ALL, new Date("2026-12-02T10:00:00Z"));
    expect(rejected.categories.necessary).toBe(true);
    expect(rejected.categories.analytics).toBe(false);
    expect(rejected.categories.preferences).toBe(false);
    expect(rejected.categories.marketing).toBe(false);
    expect(rejected.version).toBe(CONSENT_VERSION);
    expect(rejected.timestamp).toBe("2026-12-02T10:00:00.000Z");
  });

  it("serializa y recupera la decisión íntegra", () => {
    const record = buildConsent(ACCEPT_ALL);
    const parsed = parseConsent(serializeConsent(record));
    expect(parsed).toEqual(record);
  });

  it("no considera consentimiento un almacenamiento vacío o corrupto", () => {
    expect(parseConsent(null)).toBeNull();
    expect(parseConsent("")).toBeNull();
    expect(parseConsent("{")).toBeNull();
    expect(parseConsent(JSON.stringify({ version: CONSENT_VERSION }))).toBeNull();
    expect(parseConsent(JSON.stringify({ version: "0.9", categories: {} }))).toBeNull();
    const noNecessary = JSON.stringify({
      version: CONSENT_VERSION,
      timestamp: "2026-12-02T10:00:00.000Z",
      categories: { necessary: false, analytics: true },
    });
    expect(parseConsent(noNecessary)).toBeNull();
  });

  it("bloquea la analítica hasta un consentimiento explícito", () => {
    expect(canLoadAnalytics(null)).toBe(false);
    expect(canLoadAnalytics(serializeConsent(buildConsent(REJECT_ALL)))).toBe(false);
    expect(canLoadAnalytics(serializeConsent(buildConsent(ACCEPT_ALL)))).toBe(true);
    expect(canLoadAnalytics("basura")).toBe(false);
  });

  it("las categorías no esenciales quedan en falso si faltan en el registro", () => {
    const raw = JSON.stringify({
      version: CONSENT_VERSION,
      timestamp: "2026-12-02T10:00:00.000Z",
      categories: { necessary: true },
    });
    const parsed = parseConsent(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.categories.analytics).toBe(false);
    expect(hasConsentFor(parsed, "analytics")).toBe(false);
    expect(hasConsentFor(parsed, "necessary")).toBe(true);
  });

  it("lee el consentimiento del almacenamiento y tolera fallos", () => {
    const record = buildConsent(ACCEPT_ALL);
    const storage = {
      getItem: (key: string) => (key === CONSENT_STORAGE_KEY ? serializeConsent(record) : null),
    };
    expect(readConsentFromStorage(storage)).toEqual(record);
    expect(
      readConsentFromStorage({
        getItem: () => {
          throw new Error("bloqueado");
        },
      }),
    ).toBeNull();
    expect(readConsentFromStorage(null)).toBeNull();
  });
});
