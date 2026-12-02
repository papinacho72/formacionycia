/**
 * Spam-resistant email rendering.
 * The literal address never exists in the source or in the server HTML:
 * it is assembled from separate parts at runtime.
 */
const USER = ["hola"];
const DOMAIN_LABEL = ["formacionycia"];
const TLD = ["com"];

export function buildEmail(): string {
  const at = String.fromCharCode(64);
  const dot = String.fromCharCode(46);
  return `${USER.join("")}${at}${DOMAIN_LABEL.join("")}${dot}${TLD.join("")}`;
}

export function buildMailtoHref(subject?: string): string {
  const base = `mailto:${buildEmail()}`;
  return subject ? `${base}?subject=${encodeURIComponent(subject)}` : base;
}

export function obfuscatedLabel(): string {
  return `${USER.join("")} [arroba] ${DOMAIN_LABEL.join("")} [punto] ${TLD.join("")}`;
}

export function isProbablySpamBot(honeypot: unknown): boolean {
  return typeof honeypot === "string" && honeypot.trim() !== "";
}
