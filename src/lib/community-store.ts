import { HILOS_SEED } from "@/lib/data/comunidad";
import type { HiloForo, NuevaRespuestaInput, NuevoHiloInput, RespuestaForo } from "@/lib/types";

/**
 * In-memory community store used when Supabase is not configured.
 * The same interface is backed by PostgreSQL in production (see
 * supabase/schema.sql). It survives hot reloads through globalThis.
 */
interface CommunityStore {
  hilos: HiloForo[];
}

const globalForStore = globalThis as unknown as {
  __fycCommunityStore?: CommunityStore;
};

function seed(): CommunityStore {
  return { hilos: structuredClone(HILOS_SEED) };
}

function store(): CommunityStore {
  globalForStore.__fycCommunityStore ??= seed();
  return globalForStore.__fycCommunityStore;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function newId(prefix: string): string {
  const random = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return `${prefix}-${random}`;
}

function sortHilos(hilos: HiloForo[]): HiloForo[] {
  return [...hilos].sort((a, b) => {
    if (Boolean(b.fijado) !== Boolean(a.fijado)) {
      return Number(Boolean(b.fijado)) - Number(Boolean(a.fijado));
    }
    return b.fecha.localeCompare(a.fecha);
  });
}

export function listarHilos(): HiloForo[] {
  return sortHilos(store().hilos);
}

export function listarHilosPorCategoria(categoriaId: string): HiloForo[] {
  return listarHilos().filter((hilo) => hilo.categoriaId === categoriaId);
}

export function obtenerHilo(id: string): HiloForo | undefined {
  return store().hilos.find((hilo) => hilo.id === id);
}

export function crearHilo(input: NuevoHiloInput): HiloForo {
  const hilo: HiloForo = {
    id: newId("hilo"),
    categoriaId: input.categoriaId,
    titulo: input.titulo,
    autor: input.autor,
    rol: "Miembro",
    contenido: input.contenido,
    fecha: today(),
    vistas: 0,
    respuestas: [],
  };
  store().hilos.push(hilo);
  return hilo;
}

export function crearRespuesta(
  hiloId: string,
  input: NuevaRespuestaInput,
): RespuestaForo | null {
  const hilo = obtenerHilo(hiloId);
  if (!hilo) return null;
  const respuesta: RespuestaForo = {
    id: newId("respuesta"),
    autor: input.autor,
    rol: "Miembro",
    contenido: input.contenido,
    fecha: today(),
  };
  hilo.respuestas.push(respuesta);
  return respuesta;
}

export function registrarVista(hiloId: string): void {
  const hilo = obtenerHilo(hiloId);
  if (hilo) hilo.vistas += 1;
}

export function totalHilos(): number {
  return store().hilos.length;
}

export function totalRespuestas(): number {
  return store().hilos.reduce((total, hilo) => total + hilo.respuestas.length, 0);
}

export function resetCommunityStore(): void {
  globalForStore.__fycCommunityStore = seed();
}
