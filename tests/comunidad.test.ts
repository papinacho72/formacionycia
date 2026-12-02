import { beforeEach, describe, expect, it } from "vitest";

import {
  crearHilo,
  crearRespuesta,
  listarHilos,
  listarHilosPorCategoria,
  obtenerHilo,
  registrarVista,
  resetCommunityStore,
  totalHilos,
  totalRespuestas,
} from "@/lib/community-store";
import { HILOS_SEED } from "@/lib/data/comunidad";

const nuevoHilo = {
  categoriaId: "proyectos-sierra",
  titulo: "Mapa de fuentes públicas de Valdemorillo",
  autor: "Marta",
  contenido: "Quiero reunir las fuentes y rutas de agua del municipio en un mapa abierto.",
  privacidad: true as const,
};

describe("almacén de la comunidad", () => {
  beforeEach(() => {
    resetCommunityStore();
  });

  it("arranca con los hilos semilla", () => {
    expect(totalHilos()).toBe(HILOS_SEED.length);
    expect(listarHilos()[0]?.fijado).toBe(true);
  });

  it("crea un hilo y lo deja arriba del listado", () => {
    const hilo = crearHilo(nuevoHilo);
    expect(hilo.id).toMatch(/^hilo-/);
    expect(hilo.autor).toBe("Marta");
    expect(hilo.respuestas).toEqual([]);
    expect(totalHilos()).toBe(HILOS_SEED.length + 1);
    const listado = listarHilos();
    const posicion = listado.findIndex((item) => item.id === hilo.id);
    expect(posicion).toBeGreaterThanOrEqual(0);
    expect(posicion).toBeLessThanOrEqual(1);
  });

  it("filtra hilos por categoría", () => {
    const hilos = listarHilosPorCategoria("proyectos-sierra");
    expect(hilos.length).toBeGreaterThan(0);
    expect(hilos.every((hilo) => hilo.categoriaId === "proyectos-sierra")).toBe(true);
  });

  it("añade respuestas persistentes al hilo", () => {
    const hilo = crearHilo(nuevoHilo);
    const respuesta = crearRespuesta(hilo.id, {
      autor: "Diego",
      contenido: "Me sumo, puedo encargarme de los datos del catastro.",
      privacidad: true,
    });
    expect(respuesta?.id).toMatch(/^respuesta-/);
    expect(obtenerHilo(hilo.id)?.respuestas).toHaveLength(1);
    expect(totalRespuestas()).toBe(
      HILOS_SEED.reduce((total, item) => total + item.respuestas.length, 0) + 1,
    );
  });

  it("devuelve null al responder a un hilo inexistente", () => {
    expect(
      crearRespuesta("no-existe", {
        autor: "Diego",
        contenido: "Hola",
        privacidad: true,
      }),
    ).toBeNull();
  });

  it("registra vistas sin afectar a otros hilos", () => {
    const hilo = crearHilo(nuevoHilo);
    const antes = hilo.vistas;
    registrarVista(hilo.id);
    registrarVista(hilo.id);
    expect(obtenerHilo(hilo.id)?.vistas).toBe(antes + 2);
  });

  it("reinicia el almacén al estado semilla", () => {
    crearHilo(nuevoHilo);
    resetCommunityStore();
    expect(totalHilos()).toBe(HILOS_SEED.length);
    expect(obtenerHilo(nuevoHilo.titulo)).toBeUndefined();
  });
});
