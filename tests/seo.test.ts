import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { FAQ_PORTADA } from "@/lib/data/comunidad";
import { EVENTOS } from "@/lib/data/eventos";
import { RUTAS } from "@/lib/data/rutas";
import {
  buildBreadcrumbJsonLd,
  buildCourseJsonLd,
  buildEventJsonLd,
  buildFaqJsonLd,
  buildJsonLdGraph,
  buildLlmsTxt,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
import { SITE, SITE_URL } from "@/lib/site";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("JSON-LD", () => {
  it("declara EducationalOrganization con cobertura local", () => {
    const org = buildOrganizationJsonLd() as {
      "@type": string[];
      name: string;
      address: { addressLocality: string; addressRegion: string };
      areaServed: unknown[];
    };
    expect(org["@type"]).toContain("EducationalOrganization");
    expect(org.name).toBe("Formación&cia");
    expect(org.address.addressLocality).toBe("Valdemorillo");
    expect(org.address.addressRegion).toBe("Comunidad de Madrid");
    expect(org.areaServed).toHaveLength(6);
  });

  it("no expone el correo literal en datos estructurados", () => {
    const serialized = JSON.stringify(buildOrganizationJsonLd());
    expect(serialized).not.toContain("@formacionycia.com");
  });

  it("incluye WebSite en español", () => {
    const site = buildWebSiteJsonLd();
    expect(site.inLanguage).toBe("es-ES");
    expect(site["@id"]).toBe(`${SITE_URL}/#sitio`);
  });

  it("genera FAQPage con todas las preguntas", () => {
    const faq = buildFaqJsonLd(FAQ_PORTADA) as {
      "@type": string;
      mainEntity: Array<{ "@type": string; name: string }>;
    };
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity).toHaveLength(FAQ_PORTADA.length);
    expect(faq.mainEntity[0]?.["@type"]).toBe("Question");
    expect(faq.mainEntity[0]?.name).toBe(FAQ_PORTADA[0]?.pregunta);
  });

  it("marca las rutas como Course gratuito y accesible", () => {
    for (const ruta of RUTAS) {
      const course = buildCourseJsonLd(ruta) as {
        "@type": string;
        isAccessibleForFree: boolean;
        timeRequired: string;
        teaches: string[];
      };
      expect(course["@type"]).toBe("Course");
      expect(course.isAccessibleForFree).toBe(true);
      expect(course.timeRequired).toBe(`PT${ruta.horas}H`);
      expect(course.teaches.length).toBeGreaterThan(0);
    }
  });

  it("convierte los eventos en EducationEvent con fecha ISO", () => {
    const event = buildEventJsonLd(EVENTOS[0]!) as {
      "@type": string;
      startDate: string;
      eventAttendanceMode: string;
      offers: { price: string };
    };
    expect(event["@type"]).toBe("EducationEvent");
    expect(event.startDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(event.eventAttendanceMode).toContain("OfflineEventAttendanceMode");
    expect(event.offers.price).toBe("0");
  });

  it("construye migas de pan posicionadas", () => {
    const crumbs = buildBreadcrumbJsonLd([
      { name: "Inicio", path: "/" },
      { name: "Ofertas", path: "/ofertas" },
    ]) as { itemListElement: Array<{ position: number; item: string }> };
    expect(crumbs.itemListElement[1]?.position).toBe(2);
    expect(crumbs.itemListElement[1]?.item).toBe(`${SITE_URL}/ofertas`);
  });

  it("escapa el JSON-LD para impedir cierres de script", () => {
    const serialized = serializeJsonLd({
      texto: "</script><script>alert(1)</script>",
      otro: "a & b",
    });
    expect(serialized).not.toContain("</script>");
    expect(serialized).not.toContain("<script>");
    expect(serialized).toContain("\\u003c");
    expect(serialized).toContain("\\u0026");
  });

  it("agrupa nodos en un grafo schema.org", () => {
    const graph = buildJsonLdGraph([buildWebSiteJsonLd(), buildFaqJsonLd(FAQ_PORTADA)]);
    expect(graph["@context"]).toBe("https://schema.org");
    expect(graph["@graph"]).toHaveLength(2);
  });
});

describe("GEO · llms.txt", () => {
  const llms = buildLlmsTxt();

  it("resume la identidad, sede y cobertura", () => {
    expect(llms).toContain("# Formación&cia");
    expect(llms).toContain("Valdemorillo");
    expect(llms).toContain("Sierra Oeste de Madrid");
    expect(llms).toContain("Web&cia");
    expect(llms).not.toContain("Coliseum");
    expect(llms).toContain("gratuito");
  });

  it("enlaza los cinco pilares y las cuatro rutas", () => {
    for (const path of ["/ofertas", "/eventos", "/rutas-ia", "/comunidad", "/empresas-alianzas"]) {
      expect(llms).toContain(`${SITE_URL}${path}`);
    }
    for (const ruta of RUTAS) {
      expect(llms).toContain(`/rutas-ia/${ruta.slug}`);
    }
  });

  it("incluye política de citación y datos verificables", () => {
    expect(llms).toContain("Política de citación");
    expect(llms).toContain(`formacionycia.com`);
    expect(llms).toContain("Año de fundación: 2026");
  });

  it("no filtra el correo literal", () => {
    expect(llms).not.toContain(SITE.email);
  });
});

describe("sitemap y robots", () => {
  it("incluye todas las rutas públicas y las guías", async () => {
    const previous = process.env.SITE_LOCK_ENABLED;
    process.env.SITE_LOCK_ENABLED = "false";
    try {
      const entries = await sitemap();
      const urls = entries.map((entry) => entry.url);
      expect(urls).toContain(`${SITE_URL}/`);
      expect(urls).toContain(`${SITE_URL}/ofertas`);
      expect(urls).toContain(`${SITE_URL}/eventos`);
      expect(urls).toContain(`${SITE_URL}/rutas-ia`);
      expect(urls).toContain(`${SITE_URL}/comunidad`);
      expect(urls).toContain(`${SITE_URL}/empresas-alianzas`);
      for (const ruta of RUTAS) {
        expect(urls).toContain(`${SITE_URL}/rutas-ia/${ruta.slug}`);
      }
      for (const entry of entries) {
        expect(entry.priority).toBeGreaterThan(0);
        expect(entry.priority).toBeLessThanOrEqual(1);
      }
    } finally {
      if (previous === undefined) delete process.env.SITE_LOCK_ENABLED;
      else process.env.SITE_LOCK_ENABLED = previous;
    }
  });

  it("no publica sitemap mientras el cortafuegos está activo", async () => {
    const previous = process.env.SITE_LOCK_ENABLED;
    process.env.SITE_LOCK_ENABLED = "true";
    try {
      await expect(sitemap()).resolves.toEqual([]);
    } finally {
      if (previous === undefined) delete process.env.SITE_LOCK_ENABLED;
      else process.env.SITE_LOCK_ENABLED = previous;
    }
  });

  it("bloquea todo mientras el cortafuegos está activo", async () => {
    const previous = process.env.SITE_LOCK_ENABLED;
    process.env.SITE_LOCK_ENABLED = "true";
    try {
      const result = await robots();
      const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
      expect(rules.length).toBeGreaterThan(0);
      for (const rule of rules) {
        expect(rule?.disallow).toBe("/");
      }
      expect(result.sitemap).toBeUndefined();
    } finally {
      if (previous === undefined) delete process.env.SITE_LOCK_ENABLED;
      else process.env.SITE_LOCK_ENABLED = previous;
    }
  });

  it("al abrir el sitio bloquea /api y declara el sitemap", async () => {
    const previous = process.env.SITE_LOCK_ENABLED;
    process.env.SITE_LOCK_ENABLED = "false";
    try {
      const result = await robots();
      expect(result.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
      expect(result.host).toBe(SITE_URL);
      const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
      const wildcard = rules.find((rule) => rule?.userAgent === "*");
      expect(wildcard?.disallow).toContain("/api/");
    } finally {
      if (previous === undefined) delete process.env.SITE_LOCK_ENABLED;
      else process.env.SITE_LOCK_ENABLED = previous;
    }
  });

  it("al abrir el sitio permite explícitamente a los rastreadores de IA", async () => {
    const previous = process.env.SITE_LOCK_ENABLED;
    process.env.SITE_LOCK_ENABLED = "false";
    try {
      const result = await robots();
      const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
      const agents = rules.map((rule) => rule?.userAgent).flat();
      expect(agents).toContain("GPTBot");
      expect(agents).toContain("ClaudeBot");
      expect(agents).toContain("PerplexityBot");
    } finally {
      if (previous === undefined) delete process.env.SITE_LOCK_ENABLED;
      else process.env.SITE_LOCK_ENABLED = previous;
    }
  });
});

describe("higiene SEO e indexación", () => {
  const PUBLIC_PAGES = [
    "src/app/page.tsx",
    "src/app/ofertas/page.tsx",
    "src/app/eventos/page.tsx",
    "src/app/rutas-ia/page.tsx",
    "src/app/rutas-ia/[slug]/page.tsx",
    "src/app/comunidad/page.tsx",
    "src/app/empresas-alianzas/page.tsx",
    "src/app/legal/aviso-legal/page.tsx",
    "src/app/legal/privacidad/page.tsx",
    "src/app/legal/cookies/page.tsx",
  ];

  const UTILITY_PATHS = ["/lock", "/entrar", "/unirme", "/mi-campus", "/portal-asociado"];

  it("ninguna página comercial, local o de contenido declara noindex", () => {
    for (const page of PUBLIC_PAGES) {
      const source = readFileSync(join(process.cwd(), page), "utf8");
      expect(source).not.toMatch(/index:\s*false/);
      expect(source).not.toMatch(/noindex/);
    }
  });

  it("cada página comercial, local o de contenido declara canonical propio", () => {
    for (const page of PUBLIC_PAGES) {
      const source = readFileSync(join(process.cwd(), page), "utf8");
      expect(source).toContain("canonical:");
    }
  });

  it("toda ruta con noindex queda vetada en robots y fuera del sitemap", async () => {
    const previous = process.env.SITE_LOCK_ENABLED;
    process.env.SITE_LOCK_ENABLED = "false";
    try {
      const result = await robots();
      const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
      const wildcard = rules.find((rule) => rule?.userAgent === "*");
      const disallow = Array.isArray(wildcard?.disallow)
        ? wildcard.disallow
        : [wildcard?.disallow ?? ""];
      const urls = (await sitemap()).map((entry) => entry.url);
      for (const path of UTILITY_PATHS) {
        expect(disallow).toContain(path);
        expect(urls.some((url) => url.endsWith(path))).toBe(false);
      }
      for (const url of urls) {
        expect(url.startsWith(SITE_URL)).toBe(true);
      }
    } finally {
      if (previous === undefined) delete process.env.SITE_LOCK_ENABLED;
      else process.env.SITE_LOCK_ENABLED = previous;
    }
  });
});

describe("metadatos de página", () => {
  it("cada pilar declara canonical, título y descripción propios", async () => {
    const modules = await Promise.all([
      import("@/app/ofertas/page"),
      import("@/app/eventos/page"),
      import("@/app/rutas-ia/page"),
      import("@/app/comunidad/page"),
      import("@/app/empresas-alianzas/page"),
    ]);

    const expected = [
      "/ofertas",
      "/eventos",
      "/rutas-ia",
      "/comunidad",
      "/empresas-alianzas",
    ];

    modules.forEach((module, index) => {
      const metadata = module.metadata;
      expect(metadata.alternates?.canonical).toBe(expected[index]);
      expect(typeof metadata.title).toBe("string");
      expect((metadata.description ?? "").length).toBeGreaterThan(60);
      expect(Array.isArray(metadata.openGraph?.images)).toBe(true);
      expect(
        (metadata.twitter as { card?: string } | undefined)?.card,
      ).toBe("summary_large_image");
    });
  });

  it("las páginas legales también tienen canonical propio", async () => {
    const modules = await Promise.all([
      import("@/app/legal/aviso-legal/page"),
      import("@/app/legal/privacidad/page"),
      import("@/app/legal/cookies/page"),
    ]);
    const expected = [
      "/legal/aviso-legal",
      "/legal/privacidad",
      "/legal/cookies",
    ];
    modules.forEach((module, index) => {
      expect(module.metadata.alternates?.canonical).toBe(expected[index]);
      expect(Array.isArray(module.metadata.openGraph?.images)).toBe(true);
    });
  });
});
