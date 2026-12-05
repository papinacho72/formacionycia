import type { MetadataRoute } from "next";

import { resolveSiteLock } from "@/lib/site-lock";
import { SITE_URL } from "@/lib/site";

const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-Web",
  "PerplexityBot",
  "Applebot-Extended",
  "Google-Extended",
];

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Pre-launch firewall: no search engine or AI crawler may index the site
  // until Webycia OS opens it publicly.
  if (await resolveSiteLock()) {
    return {
      rules: [
        { userAgent: "*", disallow: "/" },
        ...AI_CRAWLERS.map((userAgent) => ({ userAgent, disallow: "/" })),
      ],
      host: SITE_URL,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/_next/",
          "/lock",
          "/mi-campus",
          "/portal-asociado",
          "/entrar",
          "/unirme",
        ],
      },
      ...AI_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: ["/api/"],
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
