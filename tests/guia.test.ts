import { describe, expect, it } from "vitest";

import { buildGuiaTexto } from "@/lib/guia";
import { RUTAS, getRuta } from "@/lib/data/rutas";
import { SITE_URL } from "@/lib/site";

describe("guías descargables de las rutas", () => {
  it("incluye portada, área, nivel y URL canónica", () => {
    for (const ruta of RUTAS) {
      const guia = buildGuiaTexto(ruta);
      expect(guia).toContain("FORMACIÓN&CIA · GUÍA DE LA RUTA");
      expect(guia).toContain(ruta.area);
      expect(guia).toContain(ruta.nivel);
      expect(guia).toContain(`${SITE_URL}/rutas-ia/${ruta.slug}`);
    }
  });

  it("enumera todos los módulos con su entregable", () => {
    for (const ruta of RUTAS) {
      const guia = buildGuiaTexto(ruta);
      for (const [index, modulo] of ruta.modulos.entries()) {
        expect(guia).toContain(modulo.titulo);
        expect(guia).toContain(`Entregable: ${modulo.entregable}`);
        expect(guia).toContain(`(${modulo.duracion})`);
        expect(index + 1).toBeLessThanOrEqual(ruta.modulos.length);
      }
    }
  });

  it("termina con instrucciones de comunidad y atribución", () => {
    for (const ruta of RUTAS) {
      const guia = buildGuiaTexto(ruta);
      expect(guia).toContain("7. CÓMO ESTUDIARLA");
      expect(guia).toContain("8. COMUNIDAD");
      expect(guia).toContain("Puedes compartirla citando Formación&cia");
      expect(guia.endsWith("\n")).toBe(true);
    }
  });

  it("getRuta devuelve la ruta o undefined", () => {
    expect(getRuta(RUTAS[0]!.slug)?.titulo).toBe(RUTAS[0]!.titulo);
    expect(getRuta("no-existe")).toBeUndefined();
  });
});
