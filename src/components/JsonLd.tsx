import { serializeJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // Structured data is generated from typed, trusted objects only.
      // serializeJsonLd escapes <, > and & to prevent script breakout.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}

export function OrganizationJsonLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": ["EducationalOrganization", "NGO"],
        name: SITE.name,
        url: SITE.url,
        email: SITE.email,
        description: SITE.description,
        address: {
          "@type": "PostalAddress",
          addressLocality: SITE.locality,
          addressRegion: SITE.region,
          addressCountry: SITE.countryCode,
        },
        areaServed: SITE.areaServed,
      }}
    />
  );
}
