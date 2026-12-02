/**
 * Web&cia brand system tokens.
 * Primary actions use vibrant orange with near-black ink (7.4:1 on #f97316),
 * links use accent-700 (5.2:1 on white) and informational chrome uses cobalt.
 */
export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent-500 px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-sm transition-colors hover:bg-accent-400 focus-visible:outline-accent-700 disabled:cursor-not-allowed disabled:opacity-60";

export const btnPrimaryOnDark =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent-500 px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-sm transition-colors hover:bg-accent-400 focus-visible:outline-accent-200 disabled:cursor-not-allowed disabled:opacity-60";

export const btnSecondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-surface-300 bg-white px-5 py-2.5 text-sm font-semibold text-ink-800 shadow-sm transition-colors hover:border-cobalt-500 hover:text-cobalt-700";

export const btnGhostOnDark =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/10";

export const btnSmall =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-surface-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-700 transition-colors hover:border-cobalt-500 hover:text-cobalt-700";

export const card =
  "rounded-2xl border border-surface-200 bg-white shadow-card";

export const input =
  "w-full rounded-xl border border-surface-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 shadow-sm transition-colors placeholder:text-ink-500 hover:border-surface-300 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-cobalt-200";

export const label = "block text-sm font-semibold text-ink-800";

export const errorText = "mt-1.5 text-xs font-semibold text-red-700";

export const eyebrow =
  "text-xs font-semibold uppercase tracking-[0.2em] text-accent-700";

export const sectionPad = "py-16 sm:py-24";

export const chipBase =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wide";

export const badgeAccent = `${chipBase} bg-accent-50 text-accent-800 ring-1 ring-accent-200`;
export const badgeCobalt = `${chipBase} bg-cobalt-50 text-cobalt-700 ring-1 ring-cobalt-200`;
export const badgeSlate = `${chipBase} bg-ink-50 text-ink-700 ring-1 ring-ink-100`;
export const badgeInk = `${chipBase} bg-ink-900 text-white ring-1 ring-ink-800`;
