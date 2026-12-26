import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

import { ALIADOS } from "@/lib/data/alianzas";
import {
  CATEGORIAS,
  FAQ_PORTADA,
  HILOS_SEED,
  METRICAS,
  TESTIMONIOS,
} from "@/lib/data/comunidad";
import { EVENTOS } from "@/lib/data/eventos";
import { OFERTAS } from "@/lib/data/ofertas";
import { RUTAS } from "@/lib/data/rutas";
import { buildGuiaTexto } from "@/lib/guia";
import { AREAS, MODALIDADES, MUNICIPIOS, NAV, SITE, TIPOS_OFERTA } from "@/lib/site";

const ROOT = process.cwd();

function read(relativePath: string): string {
  return readFileSync(join(ROOT, relativePath), "utf8");
}

function walk(directory: string): string[] {
  const entries = readdirSync(join(ROOT, directory), { withFileTypes: true });
  return entries.flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return walk(path);
    return [path];
  });
}

describe("identidad de marca", () => {
  it("usa el nombre exacto Formación&cia", () => {
    expect(SITE.name).toBe("Formación&cia");
    expect(SITE.shortName).toBe("Formación&cia");
  });

  it("declara el ecosistema Web&cia · Design&cia · Formación&cia", () => {
    expect(SITE.longDescription).toContain("Web&cia · Design&cia · Formación&cia");
  });

  it("conserva la propuesta de valor exacta", () => {
    expect(SITE.tagline).toBe("Tu carrera tech y tu salto en IA empiezan aquí");
    expect(SITE.description).toContain("Valdemorillo");
    expect(SITE.description).toContain("Sierra Oeste de Madrid");
  });

  it("la portada renderiza la propuesta de valor y el ecosistema propio", () => {
    const home = read("src/app/page.tsx");
    expect(home).toContain("Tu carrera tech y tu salto en IA empiezan aquí");
    expect(home).toContain("Comunidad, prácticas y formación aplicada en");
    expect(home).toContain("Web&cia");
    expect(home).toContain("Design&cia");
    expect(home).toContain("Unirme gratis a la comunidad");
  });

  it("no usa variantes incorrectas de la marca en las páginas", () => {
    const pages = [
      "src/app/page.tsx",
      "src/app/ofertas/page.tsx",
      "src/app/eventos/page.tsx",
      "src/app/rutas-ia/page.tsx",
      "src/app/comunidad/page.tsx",
      "src/app/empresas-alianzas/page.tsx",
    ];
    for (const page of pages) {
      const content = read(page);
      expect(content).not.toContain("Formacion y Cia");
      expect(content).not.toContain("Formación y Cía");
      expect(content).not.toContain("Formacioncia");
    }
  });
});

describe("gobernanza del repositorio", () => {
  it("AGENTS.md respeta el límite de 8.600 bytes", () => {
    const size = Buffer.byteLength(read("AGENTS.md"), "utf8");
    expect(size).toBeLessThanOrEqual(8600);
  });

  it("AGENTS.md fija la Regla Fast & Furious #13 (ODD y memoria arquitectónica)", () => {
    const agents = read("AGENTS.md");
    expect(agents).toContain("Regla Fast & Furious #13");
    expect(agents).toContain("Flujo Orgánico (ODD)");
    expect(agents).toContain("Memoria Persistente de Decisiones Arquitectónicas");
    expect(agents).toContain("F-166");
    expect(agents).toContain("F-xxx+1");
    expect(agents).toContain("**Qué**");
    expect(agents).toContain("**Por qué**");
    expect(agents).toContain("**Dónde**");
    expect(agents).toContain("Backfill histórico");
    expect(agents).toContain("Regla Fast & Furious #11");
    expect(agents).toContain("Regla Fast & Furious #12");
  });

  it("AGENTS.md fija la Regla 2-Strike Pivot ante dos fallos por la misma vía", () => {
    const agents = read("AGENTS.md");
    expect(agents).toContain("Regla 2-Strike Pivot");
    expect(agents).toContain("F-166");
    expect(agents).toContain("2 veces consecutivas");
    expect(agents).toContain("enfoque arquitectónico");
    expect(agents).toContain("alternativa");
    expect(agents).toContain("mismo parche");
    expect(agents).toContain("escalar");
  });

  it("AGENTS.md fija la Regla Auditoría UX/UI de 5 Estados (Design&cia Standard)", () => {
    const agents = read("AGENTS.md");
    expect(agents).toContain("Regla Auditoría UX/UI de 5 Estados");
    expect(agents).toContain("Design&cia Standard");
    for (const estado of [
      "1. Inicial",
      "2. En uso",
      "3. Vacío con CTA",
      "4. Carga/Skeleton",
      "5. Error humano con Reintentar",
    ]) {
      expect(agents).toContain(estado);
    }
  });

  it("existe el backfill histórico con Qué, Por qué y Dónde trazables", () => {
    const backfill = read("odd/tasks/backfill-historico.md");
    expect(backfill).toContain("**Qué:**");
    expect(backfill).toContain("**Por qué:**");
    expect(backfill).toContain("**Dónde:**");
    for (const sha of ["0be1fbe", "8dc7541", "9cf70ef", "35ea69a", "cdb61a6", "73c7b2a"]) {
      expect(backfill).toContain(sha);
    }
    expect(read("odd/tasks/f016-regla-13-odd-memoria.md")).toContain("Regla Fast & Furious #13");
  });

  it("AGENTS.md contiene marca, arquitectura, puertas y seguridad", () => {
    const agents = read("AGENTS.md");
    for (const section of [
      "Brand contract",
      "Stack and architecture",
      "Quality gates",
      "Accessibility",
      "SEO",
      "GEO",
      "Security and privacy",
      "Fast & Furious",
      "Higiene SEO & Indexación (regla permanente)",
    ]) {
      expect(agents).toContain(section);
    }
  });

  it("AGENTS.md exige la puerta de auditoría cruzada antes de push", () => {
    const agents = read("AGENTS.md");
    const heading = "## Puerta de Auditoría Cruzada (Antes de cada git push)";
    const start = agents.indexOf(heading);
    expect(start).toBeGreaterThan(agents.indexOf("## 8. Known limits (v1)"));

    // The gate is pinned verbatim: any added, reworded or removed sentence fails
    // deliberately, so downgrading the rule requires an explicit test change.
    expect(agents.slice(start)).toBe(
      `${heading}

**Obligatorio antes de cada \`git push\`, incluido \`origin/main\`.** Sobre árbol limpio y commits congelados, un auditor limpio, sin contexto de la implementación, audita el diff a publicar (\`git diff origin/main...HEAD\`) en cinco categorías (**seguridad**, **pérdida de datos**, **regresión visual/funcional**, **editorial** e **higiene SEO**) conforme a §1, §3, §4, §5, §6 y §7. Corrige todo hallazgo y re-audita antes de publicar: uno abierto bloquea el push. Reporta \`Audit: PASS\` con SHA auditado y hallazgos, o \`Audit: BLOCKED\`.
`,
    );
  });

  it("feature_list.json registra F-001 a F-018 con memoria Qué/Por qué/Dónde", () => {
    const inventory = JSON.parse(read("feature_list.json")) as {
      features: Array<{
        id: string;
        status: string;
        routes: string[];
        memory?: { what?: string; why?: string; where?: unknown };
      }>;
    };
    const ids = inventory.features.map((feature) => feature.id);
    expect(ids).toEqual([
      "F-001",
      "F-002",
      "F-003",
      "F-004",
      "F-005",
      "F-006",
      "F-007",
      "F-008",
      "F-009",
      "F-010",
      "F-011",
      "F-012",
      "F-013",
      "F-014",
      "F-015",
      "F-016",
      "F-017",
      "F-018",
    ]);
    expect(inventory.features.every((feature) => feature.status === "done")).toBe(true);
    for (const feature of inventory.features) {
      expect(feature.memory?.what?.trim(), `${feature.id} what`).toBeTruthy();
      expect(feature.memory?.why?.trim(), `${feature.id} why`).toBeTruthy();
      const where = feature.memory?.where;
      expect(
        Array.isArray(where)
          ? where.length > 0 && where.every((entry) => typeof entry === "string" && entry.trim())
          : typeof where === "string" && where.trim(),
        `${feature.id} where`,
      ).toBeTruthy();
    }
  });

  it("existe la bitácora fundacional con la petición original", () => {
    const log = read("odd/tasks/fundacional.md");
    expect(log).toContain("Bitácora fundacional");
    expect(log).toContain("L1 · Petición original");
    expect(log).toContain("Fast & Furious");
    expect(log).toContain("S6 · Publicación");
  });

  it("existe el esquema SQL de Supabase con RLS", () => {
    const schema = read("supabase/schema.sql");
    for (const table of [
      "fyc_offers",
      "fyc_events",
      "fyc_routes",
      "fyc_forum_threads",
      "fyc_leads_alliances",
      "fyc_applications",
      "fyc_registrations",
    ]) {
      expect(schema).toContain(`create table if not exists public.${table}`);
    }
    expect(schema).toContain("enable row level security");
    expect(schema).toContain("create policy");
  });
});

describe("cinco pilares y navegación", () => {
  it("la navegación cubre exactamente los cinco pilares", () => {
    expect(NAV).toHaveLength(5);
    expect(NAV.map((item) => item.href)).toEqual([
      "/ofertas",
      "/eventos",
      "/rutas-ia",
      "/comunidad",
      "/empresas-alianzas",
    ]);
  });

  it("cada pilar tiene una página en App Router", () => {
    for (const item of NAV) {
      expect(existsSync(join(ROOT, "src/app", `${item.href.slice(1)}/page.tsx`))).toBe(true);
    }
  });

  it("cubre los municipios de la Sierra Oeste y remoto", () => {
    expect(MUNICIPIOS).toEqual([
      "Valdemorillo",
      "Villanueva de la Cañada",
      "El Escorial",
      "Colmenarejo",
      "Majadahonda",
      "Madrid / Remoto",
    ]);
    expect(MODALIDADES).toEqual(["Presencial", "Híbrido", "Remoto"]);
    expect(TIPOS_OFERTA).toHaveLength(4);
    expect(AREAS).toHaveLength(4);
  });
});

describe("ofertas de la bolsa junior", () => {
  it("mantiene un inventario amplio, único y tipado", () => {
    expect(OFERTAS.length).toBeGreaterThanOrEqual(10);
    expect(new Set(OFERTAS.map((oferta) => oferta.id)).size).toBe(OFERTAS.length);
  });

  it("todas las ofertas usan valores permitidos y condiciones visibles", () => {
    for (const oferta of OFERTAS) {
      expect(MUNICIPIOS).toContain(oferta.municipio);
      expect(MODALIDADES).toContain(oferta.modalidad);
      expect(TIPOS_OFERTA).toContain(oferta.tipo);
      expect(AREAS).toContain(oferta.area);
      expect(oferta.compensacion.length).toBeGreaterThan(5);
      expect(oferta.descripcion.length).toBeGreaterThan(80);
      expect(oferta.responsabilidades.length).toBeGreaterThanOrEqual(3);
      expect(oferta.requisitos.length).toBeGreaterThanOrEqual(3);
      expect(oferta.plazas).toBeGreaterThan(0);
      expect(oferta.publicada).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("incluye prácticas, contratos de formación y junior", () => {
    const tipos = new Set(OFERTAS.map((oferta) => oferta.tipo));
    expect(tipos.has("Prácticas curriculares")).toBe(true);
    expect(tipos.has("Contrato formación")).toBe(true);
    expect(tipos.has("Junior")).toBe(true);
  });

  it("cubre las cuatro áreas troncales", () => {
    const areas = new Set(OFERTAS.map((oferta) => oferta.area));
    for (const area of AREAS) expect(areas.has(area)).toBe(true);
  });
});

describe("agenda de eventos", () => {
  it("publica encuentros gratuitos, presenciales y online", () => {
    expect(EVENTOS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(EVENTOS.map((evento) => evento.id)).size).toBe(EVENTOS.length);
    for (const evento of EVENTOS) {
      expect(MUNICIPIOS).toContain(evento.municipio);
      expect(evento.precio).toBe("Gratis");
      expect(evento.plazasLibres).toBeLessThanOrEqual(evento.plazas);
      expect(evento.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(evento.programa.length).toBeGreaterThanOrEqual(3);
    }
    expect(EVENTOS.some((evento) => evento.formato === "Presencial")).toBe(true);
    expect(EVENTOS.some((evento) => evento.formato === "Online")).toBe(true);
  });
});

describe("rutas formativas", () => {
  it("ofrece las cuatro áreas troncales con guía completa", () => {
    expect(RUTAS).toHaveLength(4);
    expect(new Set(RUTAS.map((ruta) => ruta.slug)).size).toBe(4);
    for (const ruta of RUTAS) {
      expect(ruta.modulos.length).toBeGreaterThanOrEqual(6);
      expect(ruta.resultados.length).toBeGreaterThanOrEqual(4);
      expect(ruta.proyectoFinal.length).toBeGreaterThan(20);
      const guia = buildGuiaTexto(ruta);
      expect(guia).toContain(ruta.titulo);
      expect(guia).toContain(ruta.proyectoFinal);
      for (const modulo of ruta.modulos) {
        expect(guia).toContain(modulo.titulo);
        expect(guia).toContain(modulo.entregable);
      }
    }
  });

  it("cubre IA de negocio, fullstack, data y ciberseguridad/RGPD", () => {
    const titulos = RUTAS.map((ruta) => ruta.titulo).join(" | ");
    expect(titulos).toContain("negocio");
    expect(titulos).toContain("fullstack");
    expect(titulos).toContain("Data Science");
    expect(titulos).toContain("Ciberseguridad");
    expect(RUTAS[3]!.resultados.join(" ")).toContain("RGPD");
  });
});

describe("comunidad y alianzas", () => {
  it("define las cuatro categorías del foro", () => {
    expect(CATEGORIAS.map((categoria) => categoria.nombre)).toEqual([
      "Presentaciones",
      "Dudas de código e IA",
      "Portfolio y CV",
      "Proyectos colaborativos Sierra Oeste",
    ]);
  });

  it("siembra hilos con respuestas y un hilo fijado", () => {
    expect(HILOS_SEED.length).toBeGreaterThanOrEqual(5);
    expect(HILOS_SEED.some((hilo) => hilo.fijado)).toBe(true);
    expect(HILOS_SEED.reduce((total, hilo) => total + hilo.respuestas.length, 0)).toBeGreaterThan(5);
  });

  it("incluye a Web&cia y Design&cia como respaldo del ecosistema", () => {
    expect(ALIADOS.some((aliado) => aliado.nombre.includes("Web&cia"))).toBe(true);
    expect(ALIADOS.some((aliado) => aliado.nombre.includes("Design&cia"))).toBe(true);
    expect(ALIADOS.some((aliado) => aliado.nombre.includes("Ayuntamiento de Valdemorillo"))).toBe(true);
  });

  it("publica métricas, testimonios y FAQ con contenido", () => {
    expect(METRICAS).toHaveLength(4);
    expect(TESTIMONIOS.length).toBeGreaterThanOrEqual(4);
    expect(FAQ_PORTADA.length).toBeGreaterThanOrEqual(5);
    for (const testimonio of TESTIMONIOS) {
      expect(testimonio.cita.length).toBeGreaterThan(60);
      expect(MUNICIPIOS).toContain(testimonio.municipio);
    }
  });
});

describe("fase MVP · ecosistema propio", () => {
  const sources = [
    ...walk("src").filter((file) => file.endsWith(".ts") || file.endsWith(".tsx")),
    ...walk("odd/tasks").filter((file) => file.endsWith(".md")),
    "AGENTS.md",
    "README.md",
    "feature_list.json",
  ];

  it("no menciona marcas externas sin convenio firmado", () => {
    const offenders = sources.filter((file) => /coliseum/i.test(readFileSync(join(ROOT, file), "utf8")));
    expect(offenders.map((file) => relative(ROOT, join(ROOT, file)))).toEqual([]);
  });

  it("mantiene la oferta de prácticas anclada al estudio propio", () => {
    const practica = OFERTAS.find((oferta) => oferta.tipo === "Prácticas curriculares");
    expect(practica?.empresa).toBe("Web&cia");
  });
});

describe("paleta Web&cia", () => {
  const css = read("src/app/globals.css");

  it("define superficies claras, navy, naranja y cobalto", () => {
    expect(css).toContain("--color-accent-500: #f97316");
    expect(css).toContain("--color-accent-600: #ea580c");
    expect(css).toContain("--color-ink-900: #0f172a");
    expect(css).toContain("--color-surface-50: #ffffff");
    expect(css).toContain("--color-cobalt-500: #2563eb");
  });

  it("elimina los tokens verde y crema anteriores", () => {
    const legacy = /jade-|sand-|honey-|emerald/;
    const guard = join("tests", "marca-contenido.test.ts");
    const offenders = [...walk("src"), ...walk("tests")]
      .filter((file) => file !== guard)
      .filter((file) => legacy.test(readFileSync(join(ROOT, file), "utf8")));
    expect(offenders.map((file) => relative(ROOT, file))).toEqual([]);
  });
});
