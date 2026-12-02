export const CONSENT_STORAGE_KEY = "fyc-consent";
export const CONSENT_VERSION = "1.0";

export interface ConsentCategories {
  necessary: true;
  analytics: boolean;
  preferences: boolean;
  marketing: boolean;
}

export interface ConsentRecord {
  version: string;
  timestamp: string;
  categories: ConsentCategories;
}

export interface ConsentChoice {
  analytics: boolean;
  preferences: boolean;
  marketing: boolean;
}

export const REJECT_ALL: ConsentChoice = {
  analytics: false,
  preferences: false,
  marketing: false,
};

export const ACCEPT_ALL: ConsentChoice = {
  analytics: true,
  preferences: true,
  marketing: true,
};

/**
 * Essential storage (consent itself, security, session) is always allowed.
 * Nothing else may run before an explicit choice: that is the prior-blocking
 * requirement of the CMP.
 */
export function buildConsent(
  choice: ConsentChoice,
  now: Date = new Date(),
): ConsentRecord {
  return {
    version: CONSENT_VERSION,
    timestamp: now.toISOString(),
    categories: {
      necessary: true,
      analytics: choice.analytics,
      preferences: choice.preferences,
      marketing: choice.marketing,
    },
  };
}

export function serializeConsent(record: ConsentRecord): string {
  return JSON.stringify(record);
}

export function parseConsent(raw: string | null | undefined): ConsentRecord | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const candidate = parsed as Partial<ConsentRecord>;
    if (candidate.version !== CONSENT_VERSION) return null;
    if (typeof candidate.timestamp !== "string") return null;
    if (Number.isNaN(Date.parse(candidate.timestamp))) return null;
    const categories = candidate.categories as Partial<ConsentCategories> | undefined;
    if (!categories || categories.necessary !== true) return null;
    return {
      version: CONSENT_VERSION,
      timestamp: candidate.timestamp,
      categories: {
        necessary: true,
        analytics: categories.analytics === true,
        preferences: categories.preferences === true,
        marketing: categories.marketing === true,
      },
    };
  } catch {
    return null;
  }
}

export function hasConsentFor(
  record: ConsentRecord | null,
  category: keyof ConsentCategories,
): boolean {
  if (!record) return category === "necessary";
  return record.categories[category] === true;
}

/**
 * Analytics may only load after an explicit analytics grant. A missing or
 * corrupt record never counts as consent.
 */
export function canLoadAnalytics(raw: string | null | undefined): boolean {
  return hasConsentFor(parseConsent(raw), "analytics");
}

export function readConsentFromStorage(
  storage: Pick<Storage, "getItem"> | null | undefined,
): ConsentRecord | null {
  if (!storage) return null;
  try {
    return parseConsent(storage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}
