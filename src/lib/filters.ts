import type { Oferta } from "@/lib/types";

export interface OfertaFiltros {
  municipio: string;
  modalidad: string;
  tipo: string;
  area: string;
  texto?: string;
}

export const FILTROS_VACIOS: OfertaFiltros = {
  municipio: "Todos",
  modalidad: "Todas",
  tipo: "Todos",
  area: "Todas",
};

const ALL_VALUES = new Set(["", "Todos", "Todas"]);

function normalizar(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filtrarOfertas(
  ofertas: readonly Oferta[],
  filtros: OfertaFiltros,
): Oferta[] {
  const texto = normalizar(filtros.texto ?? "");

  return ofertas.filter((oferta) => {
    if (!ALL_VALUES.has(filtros.municipio) && oferta.municipio !== filtros.municipio) {
      return false;
    }
    if (!ALL_VALUES.has(filtros.modalidad) && oferta.modalidad !== filtros.modalidad) {
      return false;
    }
    if (!ALL_VALUES.has(filtros.tipo) && oferta.tipo !== filtros.tipo) {
      return false;
    }
    if (!ALL_VALUES.has(filtros.area) && oferta.area !== filtros.area) {
      return false;
    }
    if (texto !== "") {
      const haystack = normalizar(
        `${oferta.titulo} ${oferta.empresa} ${oferta.descripcion} ${oferta.area} ${oferta.municipio}`,
      );
      if (!haystack.includes(texto)) return false;
    }
    return true;
  });
}

export function ordenarOfertas(ofertas: readonly Oferta[]): Oferta[] {
  return [...ofertas].sort((a, b) => {
    if (Boolean(b.destacada) !== Boolean(a.destacada)) {
      return Number(Boolean(b.destacada)) - Number(Boolean(a.destacada));
    }
    return b.publicada.localeCompare(a.publicada);
  });
}

export function contarActivos(filtros: OfertaFiltros): number {
  return [filtros.municipio, filtros.modalidad, filtros.tipo, filtros.area].filter(
    (value) => !ALL_VALUES.has(value),
  ).length;
}

export function limpiarFiltros(filtros: OfertaFiltros): OfertaFiltros {
  return { ...FILTROS_VACIOS, texto: filtros.texto ?? "" };
}
