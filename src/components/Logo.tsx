export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="grid size-9 place-items-center rounded-xl bg-ink-900 text-lg font-semibold text-accent-300 shadow-sm ring-1 ring-ink-800/40"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 4h10" />
          <path d="M7 4v16" />
          <path d="M7 12h7" />
          <path d="M15 20c2.2 0 4-1.8 4-4V4" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.32rem] font-semibold tracking-tight text-ink-900">
          Formación<span className="text-accent-600">&</span>cia
        </span>
        {!compact ? (
          <span className="mt-1 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-ink-500">
            Sierra Oeste · Madrid
          </span>
        ) : null}
      </span>
    </span>
  );
}
