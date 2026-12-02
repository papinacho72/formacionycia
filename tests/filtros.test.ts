import { describe, expect, it } from "vitest";

import { OFERTAS } from "@/lib/data/ofertas";
import {
  contarActivos,
  FILTROS_VACIOS,
  filtrarOfertas,
  limpiarFiltros,
  ordenarOfertas,
} from "@/lib/filters";

describe("filtros de la bolsa", () => {
  it("sin filtros devuelve todas las ofertas", () => {
    expect(filtrarOfertas(OFERTAS, FILTROS_VACIOS)).toHaveLength(OFERTAS.length);
  });

  it("filtra por municipio", () => {
    const result = filtrarOfertas(OFERTAS, { ...FILTROS_VACIOS, municipio: "El Escorial" });
    expect(result).toHaveLength(3);
    expect(result.every((oferta) => oferta.municipio === "El Escorial")).toBe(true);
  });

  it("filtra por modalidad remota", () => {
    const result = filtrarOfertas(OFERTAS, { ...FILTROS_VACIOS, modalidad: "Remoto" });
    expect(result).toHaveLength(3);
    expect(result.every((oferta) => oferta.modalidad === "Remoto")).toBe(true);
  });

  it("filtra por tipo junior", () => {
    const result = filtrarOfertas(OFERTAS, { ...FILTROS_VACIOS, tipo: "Junior" });
    expect(result).toHaveLength(3);
  });

  it("filtra por área de datos", () => {
    const result = filtrarOfertas(OFERTAS, { ...FILTROS_VACIOS, area: "Data Science" });
    expect(result).toHaveLength(3);
  });

  it("combina filtros y búsqueda de texto sin acentos", () => {
    const result = filtrarOfertas(OFERTAS, {
      ...FILTROS_VACIOS,
      municipio: "Valdemorillo",
      tipo: "Junior",
      texto: "comercio",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe("valdemorillo-digital-junior-frontend");
  });

  it("busca en descripción y empresa ignorando mayúsculas y tildes", () => {
    const result = filtrarOfertas(OFERTAS, {
      ...FILTROS_VACIOS,
      texto: "cooperativa",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.empresa).toContain("Cooperativa");

    const sinTildes = filtrarOfertas(OFERTAS, {
      ...FILTROS_VACIOS,
      texto: "practicas",
    });
    expect(sinTildes.length).toBeGreaterThan(0);
  });

  it("devuelve lista vacía cuando no hay coincidencias", () => {
    const result = filtrarOfertas(OFERTAS, {
      ...FILTROS_VACIOS,
      municipio: "El Escorial",
      area: "Ciberseguridad",
      tipo: "Junior",
    });
    expect(result).toHaveLength(0);
  });

  it("cuenta filtros activos y los limpia conservando el texto", () => {
    const filtros = {
      municipio: "El Escorial",
      modalidad: "Remoto",
      tipo: "Todos",
      area: "Data Science",
      texto: "python",
    };
    expect(contarActivos(filtros)).toBe(3);
    expect(limpiarFiltros(filtros)).toEqual({ ...FILTROS_VACIOS, texto: "python" });
  });

  it("ordena destacadas primero y después por fecha descendente", () => {
    const result = ordenarOfertas(OFERTAS);
    const firstNonFeatured = result.findIndex((oferta) => !oferta.destacada);
    expect(firstNonFeatured).toBeGreaterThan(0);
    expect(result.slice(0, firstNonFeatured).every((oferta) => oferta.destacada)).toBe(true);
    const fechas = result.slice(firstNonFeatured).map((oferta) => oferta.publicada);
    expect([...fechas].sort().reverse()).toEqual(fechas);
  });

  it("no muta el array original al ordenar", () => {
    const copy = [...OFERTAS];
    ordenarOfertas(OFERTAS);
    expect(OFERTAS).toEqual(copy);
  });
});
