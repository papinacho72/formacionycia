import { buildLlmsTxt } from "@/lib/seo";
import { resolveSiteLock } from "@/lib/site-lock";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  if (await resolveSiteLock()) {
    return new Response(
      "# Formación&cia\n\nSitio en construcción. Contenido reservado hasta la apertura oficial.\n",
      {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      },
    );
  }

  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
