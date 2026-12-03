import { apiError, apiJson, readJsonBody } from "@/lib/api";
import {
  actionOf,
  asRecord,
  flag,
  idOf,
  nowIso,
  num,
  pick,
  requireSyncAuth,
  syncSupabase,
  syncUnavailable,
  text,
} from "@/lib/sync";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const auth = requireSyncAuth(request);
  if (auth) return auth;

  const supabase = syncSupabase();
  if (!supabase) return syncUnavailable();

  const parsed = await readJsonBody(request, 32_000);
  if (!parsed.ok) return parsed.response;

  const payload = asRecord(parsed.value);
  if (!payload) return apiError({ _: "El cuerpo JSON no es válido." }, 422);

  const action = actionOf(payload);
  const thread = asRecord(payload.thread) ?? asRecord(payload.data) ?? payload;
  let id = idOf(thread);

  if (!id && action === "upsert") {
    id = globalThis.crypto.randomUUID();
  }
  if (!id) return apiError({ id: "Falta el id del hilo." }, 422);

  const table = supabase.from("fyc_forum_threads");

  if (action === "delete") {
    const { error } = await table.delete().eq("id", id);
    if (error) return apiError({ _: "No se pudo eliminar el hilo." }, 502);
    return apiJson({ ok: true, resource: "threads", action, id });
  }

  if (action === "publish" || action === "unpublish") {
    const { error } = await table
      .update({ published: action === "publish", updated_at: nowIso() })
      .eq("id", id);
    if (error) return apiError({ _: "No se pudo cambiar el estado del hilo." }, 502);
    return apiJson({ ok: true, resource: "threads", action, id });
  }

  if (action === "pin" || action === "unpin") {
    const { error } = await table
      .update({ pinned: action === "pin", updated_at: nowIso() })
      .eq("id", id);
    if (error) return apiError({ _: "No se pudo fijar el hilo." }, 502);
    return apiJson({ ok: true, resource: "threads", action, id });
  }

  if (action !== "upsert") {
    return apiError(
      { action: "Acción no soportada. Usa upsert, publish, unpublish, pin, unpin o delete." },
      422,
    );
  }

  const title = text(pick(thread, "title", "titulo"), 160);
  const author = text(pick(thread, "author", "autor"), 80);
  const content = text(pick(thread, "content", "contenido"), 4_000);
  const categoryId = text(pick(thread, "categoryId", "category_id"), 60);

  if (!title) return apiError({ title: "Falta el título del hilo." }, 422);
  if (!author) return apiError({ author: "Falta el autor del hilo." }, 422);
  if (!content) return apiError({ content: "Falta el contenido del hilo." }, 422);
  if (!categoryId) return apiError({ categoryId: "Falta la categoría del hilo." }, 422);

  const row = {
    id,
    category_id: categoryId,
    title,
    author,
    role: text(pick(thread, "role", "rol"), 60) || "Miembro",
    content,
    views: Math.max(0, num(pick(thread, "views", "vistas"), 0)),
    pinned: flag(pick(thread, "pinned", "fijado")),
    published: flag(pick(thread, "published", "publicado"), true),
    updated_at: nowIso(),
  };

  const { error } = await supabase
    .from("fyc_forum_threads")
    .upsert(row, { onConflict: "id" });

  if (error) return apiError({ _: "No se pudo guardar el hilo." }, 502);

  return apiJson({ ok: true, resource: "threads", action, id }, 201);
}
