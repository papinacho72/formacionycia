import { apiError, apiJson, rateLimitResponse, readJsonBody } from "@/lib/api";
import { crearRespuesta, obtenerHilo } from "@/lib/community-store";
import { isProbablySpamBot } from "@/lib/email";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { getSupabaseServer } from "@/lib/supabase";
import { validateRespuesta } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  const limit = checkRateLimit(`respuestas:${clientKey(request.headers)}`, 12, 60_000);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const parsed = await readJsonBody(request, 16_000);
  if (!parsed.ok) return parsed.response;

  const body = parsed.value as Record<string, unknown> | null;
  if (isProbablySpamBot(body?.website)) {
    return apiError({ _: "No hemos podido publicar la respuesta." }, 400);
  }

  const validation = validateRespuesta(parsed.value);
  if (!validation.ok) return apiError(validation.errors, 422);

  const supabase = getSupabaseServer();
  if (supabase) {
    const { data: hilo, error: hiloError } = await supabase
      .from("fyc_forum_threads")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (hiloError) {
      console.error("[comunidad] Supabase lookup failed", hiloError.code);
      return apiError({ _: "No hemos podido comprobar el hilo." }, 502);
    }
    if (!hilo) {
      return apiError({ _: "El hilo no existe." }, 404);
    }

    const { data, error } = await supabase
      .from("fyc_forum_replies")
      .insert({
        thread_id: id,
        author: validation.data.autor,
        role: "Miembro",
        content: validation.data.contenido,
      })
      .select("id, author, role, content, created_at")
      .single();

    if (error || !data) {
      console.error("[comunidad] Supabase reply insert failed", error?.code);
      return apiError({ _: "No hemos podido publicar la respuesta." }, 502);
    }

    return apiJson({
      ok: true,
      respuesta: {
        id: String(data.id),
        autor: String(data.author),
        rol: String(data.role ?? "Miembro"),
        contenido: String(data.content),
        fecha: String(data.created_at).slice(0, 10),
      },
      message: "Respuesta publicada.",
    }, 201);
  }

  const hilo = obtenerHilo(id);
  if (!hilo) return apiError({ _: "El hilo no existe." }, 404);

  const respuesta = crearRespuesta(id, validation.data);
  if (!respuesta) return apiError({ _: "El hilo no existe." }, 404);

  return apiJson({ ok: true, respuesta, message: "Respuesta publicada." }, 201);
}
