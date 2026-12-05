import type { MetadataRoute } from "next";

import { getRutas } from "@/lib/data/queries";
import { resolveSiteLock } from "@/lib/site-lock";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // No sitemap while the pre-launch firewall is on.
  if (await resolveSiteLock()) return [];

  const lastModified = new Date();
  const rutas = await getRutas();

  const staticRoutes: Array<{
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  }> = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/ofertas", priority: 0.9, changeFrequency: "daily" },
    { path: "/eventos", priority: 0.9, changeFrequency: "weekly" },
    { path: "/rutas-ia", priority: 0.9, changeFrequency: "monthly" },
    { path: "/comunidad", priority: 0.8, changeFrequency: "daily" },
    { path: "/empresas-alianzas", priority: 0.8, changeFrequency: "monthly" },
    { path: "/legal/aviso-legal", priority: 0.2, changeFrequency: "yearly" },
    { path: "/legal/privacidad", priority: 0.2, changeFrequency: "yearly" },
    { path: "/legal/cookies", priority: 0.2, changeFrequency: "yearly" },
  ];

  const rutasEntries = rutas.map((ruta) => ({
    url: `${SITE_URL}/rutas-ia/${ruta.slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...rutasEntries,
  ];
}
