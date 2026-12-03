import type { Metadata, Viewport } from "next";

import { CookieConsent } from "@/components/CookieConsent";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { buildJsonLdGraph, buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo";
import { SITE, SITE_URL } from "@/lib/site";
import { resolveSiteLock } from "@/lib/site-lock";
import { getSessionAssociate } from "@/lib/associate-session";
import { getSessionStudent } from "@/lib/student-session";

import "./globals.css";

const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Formación&cia · Comunidad tech y formación en IA en la Sierra Oeste",
    template: "%s · Formación&cia",
  },
  description: SITE.description,
  applicationName: SITE.name,
  generator: "Next.js",
  keywords: [
    "Formación&cia",
    "formacionycia",
    "comunidad tech Sierra Oeste",
    "prácticas junior Valdemorillo",
    "formación IA Madrid",
    "cursos IA gratuitos",
    "empleo junior El Escorial",
    "eventos tecnología Valdemorillo",
    "Web&cia ingeniería digital",
    "Design&cia diseño UX",
    "FUNDAE formación IA",
  ],
  authors: [{ name: SITE.legalName, url: SITE_URL }],
  creator: SITE.legalName,
  publisher: SITE.legalName,
  category: "education",
  alternates: { canonical: "/" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "/",
    siteName: SITE.name,
    title: "Formación&cia · Tu carrera tech y tu salto en IA empiezan aquí",
    description: SITE.description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Formación&cia, comunidad tech y formación aplicada en IA en la Sierra Oeste de Madrid",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Formación&cia · Comunidad tech en la Sierra Oeste",
    description: SITE.description,
    images: ["/opengraph-image"],
  },
  formatDetection: { email: false, address: false, telephone: false },
};

export async function generateMetadata(): Promise<Metadata> {
  const locked = await resolveSiteLock();
  return {
    ...baseMetadata,
    robots: locked
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}

export const viewport: Viewport = {
  themeColor: "#0f172a",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [student, associate] = await Promise.all([
    getSessionStudent(),
    getSessionAssociate(),
  ]);

  return (
    <html lang="es">
      <body className="min-h-dvh bg-surface-50 text-ink-900 antialiased">
        <JsonLd data={buildJsonLdGraph([buildOrganizationJsonLd(), buildWebSiteJsonLd()])} />
        <SkipLink />
        <SiteHeader
          studentName={student?.fullName ?? null}
          associateName={
            associate ? associate.nombreComercial || associate.razonSocial : null
          }
        />
        <main id="contenido" tabIndex={-1} className="min-h-[60vh] focus:outline-none">
          {children}
        </main>
        <SiteFooter />
        <CookieConsent />
      </body>
    </html>
  );
}
