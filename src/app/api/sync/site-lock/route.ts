import { apiError, apiJson, readJsonBody } from "@/lib/api";
import {
  clearSiteLockCache,
  resolveSiteLock,
  SITE_LOCK_SETTING_KEY,
} from "@/lib/site-lock";
import {
  asRecord,
  nowIso,
  requireSyncAuth,
  syncSupabase,
  syncUnavailable,
} from "@/lib/sync";

export const dynamic = "force-dynamic";

function envOverrideActive(): boolean {
  const raw = process.env.SITE_LOCK_ENABLED?.trim().toLowerCase();
  return raw === "true" || raw === "false";
}

export async function GET(request: Request): Promise<Response> {
  const auth = requireSyncAuth(request);
  if (auth) return auth;

  const supabase = syncSupabase();
  if (!supabase) return syncUnavailable();

  const { data, error } = await supabase
    .from("fyc_settings")
    .select("value")
    .eq("key", SITE_LOCK_SETTING_KEY)
    .maybeSingle();

  if (error) return apiError({ _: "No se pudo leer el estado del cortafuegos." }, 502);

  return apiJson({
    ok: true,
    enabled: await resolveSiteLock(),
    remote: data?.value === "true" ? true : data?.value === "false" ? false : null,
    envOverride: envOverrideActive(),
  });
}

export async function POST(request: Request): Promise<Response> {
  const auth = requireSyncAuth(request);
  if (auth) return auth;

  const supabase = syncSupabase();
  if (!supabase) return syncUnavailable();

  const parsed = await readJsonBody(request, 2_000);
  if (!parsed.ok) return parsed.response;

  const payload = asRecord(parsed.value);
  if (!payload || typeof payload.enabled !== "boolean") {
    return apiError({ enabled: "Envía { \"enabled\": true | false }." }, 422);
  }

  const { error } = await supabase.from("fyc_settings").upsert(
    {
      key: SITE_LOCK_SETTING_KEY,
      value: payload.enabled ? "true" : "false",
      updated_at: nowIso(),
    },
    { onConflict: "key" },
  );

  if (error) return apiError({ _: "No se pudo actualizar el cortafuegos." }, 502);

  clearSiteLockCache();

  return apiJson({
    ok: true,
    remote: payload.enabled,
    enabled: await resolveSiteLock(),
    envOverride: envOverrideActive(),
    note: envOverrideActive()
      ? "SITE_LOCK_ENABLED tiene prioridad sobre el estado remoto."
      : "El estado remoto se aplica en la próxima petición.",
  });
}
