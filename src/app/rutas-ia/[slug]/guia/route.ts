import { RUTAS, getRuta } from "@/lib/data/rutas";
import { buildGuiaTexto } from "@/lib/guia";

export function generateStaticParams() {
  return RUTAS.map((ruta) => ({ slug: ruta.slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  const { slug } = await params;
  const ruta = getRuta(slug);
  if (!ruta) {
    return new Response("Ruta no encontrada", { status: 404 });
  }

  return new Response(buildGuiaTexto(ruta), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="guia-${ruta.slug}.txt"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
