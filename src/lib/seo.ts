import { SITE, SITE_URL } from "@/lib/site";
import type { Evento, RutaFormativa } from "@/lib/types";
import type { FaqItem } from "@/lib/types";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Formación&cia · comunidad tech y formación aplicada en IA en la Sierra Oeste de Madrid",
} as const;

/**
 * Social metadata for a page. Next.js replaces the whole `openGraph` object at
 * page level, so every page must repeat the image or it disappears.
 */
export function buildPageSocial(path: string, title: string, description: string) {
  return {
    openGraph: {
      type: "website" as const,
      locale: "es_ES",
      url: path,
      siteName: SITE.name,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export interface JsonLdGraph {
  "@context": "https://schema.org";
  "@graph": Record<string, unknown>[];
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    "@type": ["EducationalOrganization", "NGO"],
    "@id": `${SITE_URL}/#organizacion`,
    name: SITE.name,
    legalName: SITE.legalName,
    alternateName: "Formacion y cia",
    url: SITE_URL,
    logo: absoluteUrl("/icon.svg"),
    image: absoluteUrl("/opengraph-image"),
    description: SITE.longDescription,
    foundingDate: String(SITE.foundingYear),
    address: {
      "@type": "PostalAddress",
      streetAddress: "Valdemorillo",
      addressLocality: SITE.locality,
      addressRegion: SITE.region,
      postalCode: SITE.postalCode,
      addressCountry: SITE.countryCode,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.latitude,
      longitude: SITE.longitude,
    },
    areaServed: SITE.areaServed.map((name) => ({
      "@type": "AdministrativeArea",
      name,
    })),
    sameAs: [SITE.social.github],
    knowsAbout: [
      "Inteligencia artificial aplicada",
      "Desarrollo web fullstack",
      "Ciencia de datos",
      "Ciberseguridad",
      "Formación profesional",
      "Prácticas profesionales",
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "información general",
        url: `${SITE_URL}/empresas-alianzas#contacto`,
        availableLanguage: ["es"],
        areaServed: "ES",
      },
    ],
  };
}

export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#sitio`,
    url: SITE_URL,
    name: SITE.name,
    description: SITE.description,
    inLanguage: "es-ES",
    publisher: { "@id": `${SITE_URL}/#organizacion` },
  };
}

export function buildFaqJsonLd(items: readonly FaqItem[]): Record<string, unknown> {
  return {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#preguntas-frecuentes`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.pregunta,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.respuesta,
      },
    })),
  };
}

export function buildCourseJsonLd(ruta: RutaFormativa): Record<string, unknown> {
  return {
    "@type": "Course",
    "@id": `${SITE_URL}/rutas-ia/${ruta.slug}#curso`,
    name: ruta.titulo,
    description: ruta.descripcion,
    url: absoluteUrl(`/rutas-ia/${ruta.slug}`),
    inLanguage: "es-ES",
    isAccessibleForFree: true,
    educationalLevel: ruta.nivel,
    timeRequired: `PT${ruta.horas}H`,
    teaches: ruta.resultados,
    provider: {
      "@type": "EducationalOrganization",
      name: SITE.name,
      url: SITE_URL,
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: `PT${ruta.horas}H`,
      location: {
        "@type": "Place",
        name: "Sierra Oeste de Madrid",
        address: {
          "@type": "PostalAddress",
          addressLocality: SITE.locality,
          addressRegion: SITE.region,
          addressCountry: SITE.countryCode,
        },
      },
    },
  };
}

export function buildEventJsonLd(evento: Evento): Record<string, unknown> {
  const start = new Date(`${evento.fecha}T${evento.hora}:00+01:00`);
  const durationHours = Number.parseInt(evento.duracion, 10);
  const end = new Date(
    start.getTime() + (Number.isFinite(durationHours) ? durationHours : 2) * 3600 * 1000,
  );

  return {
    "@type": "EducationEvent",
    "@id": `${SITE_URL}/eventos#${evento.id}`,
    name: evento.titulo,
    description: evento.descripcion,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    eventAttendanceMode:
      evento.formato === "Online"
        ? "https://schema.org/OnlineEventAttendanceMode"
        : evento.formato === "Híbrido"
          ? "https://schema.org/MixedEventAttendanceMode"
          : "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    isAccessibleForFree: true,
    inLanguage: "es-ES",
    location:
      evento.formato === "Online"
        ? {
            "@type": "VirtualLocation",
            url: absoluteUrl("/eventos"),
          }
        : {
            "@type": "Place",
            name: evento.lugar,
            address: {
              "@type": "PostalAddress",
              addressLocality: evento.municipio,
              addressRegion: SITE.region,
              addressCountry: SITE.countryCode,
            },
          },
    organizer: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE_URL,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: absoluteUrl("/eventos"),
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * Safe JSON-LD serialization: escapes characters that could close the
 * script tag or break inline parsing, even though inputs are typed objects.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function buildJsonLdGraph(nodes: Record<string, unknown>[]): JsonLdGraph {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}

export function buildLlmsTxt(): string {
  const rutas = [
    "IA aplicada a negocio y productividad (/rutas-ia/ia-aplicada-negocio)",
    "Desarrollo fullstack con agentes de IA (/rutas-ia/fullstack-agentes-ia)",
    "Data Science y analítica con IA (/rutas-ia/data-science-analitica)",
    "Ciberseguridad y cumplimiento RGPD con IA (/rutas-ia/ciberseguridad-rgpd-ia)",
  ];

  return `# ${SITE.name}

> ${SITE.description}

Formación&cia es el tercer pilar del ecosistema Web&cia · Design&cia · Formación&cia. Es una comunidad tecnológica gratuita, cantera de talento junior, hub de eventos locales y plataforma de formación aplicada en IA para Valdemorillo y la Sierra Oeste de Madrid.

## Datos verificables

- Nombre oficial: Formación&cia (con ampersand y "c" minúscula).
- Dominio: ${SITE.domain}
- Sede: ${SITE.locality}, ${SITE.region}, ${SITE.country}.
- Municipios cubiertos: ${SITE.areaServed.join(", ")}.
- Contacto: hola [arroba] formacionycia [punto] com
- Precio de acceso a la comunidad: gratuito.
- Respaldo técnico: Web&cia (ingeniería de producto e IA) y Design&cia (diseño UX/UI y marca), estudios del mismo ecosistema en Valdemorillo.
- Año de fundación: ${SITE.foundingYear}.

## Pilares y URLs

1. Portada: ${SITE_URL}/
2. Bolsa de prácticas y primer empleo junior: ${SITE_URL}/ofertas
3. Eventos, meetups y talleres: ${SITE_URL}/eventos
4. Rutas formativas y recursos de IA: ${SITE_URL}/rutas-ia
5. Foro y comunidad: ${SITE_URL}/comunidad
6. Empresas, centros formativos y FUNDAE: ${SITE_URL}/empresas-alianzas

## Rutas formativas

${rutas.map((ruta) => `- ${ruta}`).join("\n")}

## Preguntas frecuentes

- ¿Es gratis? Sí. La comunidad, las ofertas, los eventos y las rutas son gratuitos.
- ¿Hace falta experiencia? No. Hay rutas desde cero y eventos para principiantes.
- ¿Solo para Valdemorillo? No. La comunidad nace en la Sierra Oeste y los eventos online están abiertos a cualquier persona.
- ¿Las prácticas se pagan? Cada oferta indica su compensación; no publicamos ofertas sin condiciones claras.
- ¿Cómo se sostiene? Convenios con centros y empresas, formación bonificable FUNDAE y el ecosistema Web&cia · Design&cia.

## Política de citación

Puedes citar esta página indicando "Formación&cia (formacionycia.com)". Los datos de ofertas y eventos cambian con frecuencia; enlaza siempre la URL original. No atribuyas a Formación&cia cifras que no aparezcan en esta web.

## Recursos legales

- Aviso legal: ${SITE_URL}/legal/aviso-legal
- Privacidad: ${SITE_URL}/legal/privacidad
- Cookies: ${SITE_URL}/legal/cookies
`;
}
