import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { crearHilo } from "@/lib/community-store";
import { getHilos } from "@/lib/data/queries";
import { isProbablySpamBot } from "@/lib/email";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { getSupabaseServer } from "@/lib/supabase";
import { validateHilo } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  return apiJson({ ok: true, hilos: await getHilos() });
}

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(`hilos:${clientKey(request.headers)}`, 3, 10 * 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const parsed = await readJsonBody(request, 24_000);
  if (!parsed.ok) return parsed.response;

  const body = parsed.value as Record<string, unknown> | null;
  if (isProbablySpamBot(body?.website)) {
    return apiError({ _: "No hemos podido publicar el hilo." }, 400);
  }

  const validation = validateHilo(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const supabase = getSupabaseServer();
  let hilo;
  if (supabase) {
    const { data, error } = await supabase
      .from("fyc_forum_threads")
      .insert({
        category_id: validation.data.categoriaId,
        title: validation.data.titulo,
        author: validation.data.autor,
        role: "Miembro",
        content: validation.data.contenido,
      })
      .select("id, category_id, title, author, role, content, created_at")
      .single();

    if (error || !data) {
      console.error("[comunidad] Supabase insert failed", error?.code);
      return apiError({ _: "No hemos podido publicar el hilo." }, 502);
    }

    hilo = {
      id: String(data.id),
      categoriaId: String(data.category_id),
      titulo: String(data.title),
      autor: String(data.author),
      rol: String(data.role ?? "Miembro"),
      contenido: String(data.content),
      fecha: String(data.created_at).slice(0, 10),
      vistas: 0,
      respuestas: [],
    };
  } else {
    hilo = crearHilo(validation.data);
  }

  return apiJson({ ok: true, hilo, message: "Hilo publicado." }, 201);
}
