const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Madrid",
});

const shortFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "short",
  timeZone: "Europe/Madrid",
});

const monthFormatter = new Intl.DateTimeFormat("es-ES", {
  month: "long",
  timeZone: "Europe/Madrid",
});

/** Parses an ISO date (YYYY-MM-DD) at Madrid noon to avoid timezone drift. */
export function parseIsoDate(iso: string): Date {
  return new Date(`${iso}T12:00:00+01:00`);
}

export function formatFecha(iso: string): string {
  return dateFormatter.format(parseIsoDate(iso));
}

export function formatFechaCorta(iso: string): string {
  return shortFormatter.format(parseIsoDate(iso));
}

export function formatMes(iso: string): string {
  const value = monthFormatter.format(parseIsoDate(iso));
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function fechaLegible(iso: string): string {
  return `Día ${iso.slice(8, 10)} · ${formatFecha(iso)}`;
}

export function isFuture(iso: string, now: Date = new Date()): boolean {
  return parseIsoDate(iso).getTime() >= now.getTime();
}

export function nextEventDate(eventos: ReadonlyArray<{ fecha: string }>, now: Date = new Date()):
  | string
  | null {
  const upcoming = eventos
    .map((evento) => evento.fecha)
    .filter((fecha) => isFuture(fecha, now))
    .sort();
  return upcoming[0] ?? null;
}
