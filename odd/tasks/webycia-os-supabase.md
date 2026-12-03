# Webycia OS · Cortafuegos de pre-lanzamiento y datos dinámicos

Branch: `main` · Delivery: direct commit + push (autorizado por el usuario) · Runner: `vitest`

## Specs

- **S1 · Cortafuegos configurable.** Mientras `SITE_LOCK_ENABLED` sea `true` (o esté sin definir, valor seguro por defecto), todas las rutas públicas redirigen a una pantalla elegante «Formación&cia · En construcción (Acceso privado de equipo y aliados)». El acceso se desbloquea con `SITE_ACCESS_PASSWORD` mediante cookie firmada HttpOnly. Se emite `X-Robots-Tag: noindex, nofollow` y `robots.txt` restrictivo para buscadores y rastreadores de IA.
- **S2 · Conmutación remota del cortafuegos.** `POST /api/sync/site-lock` con `FORMATION_SYNC_TOKEN` permite a Webycia OS activar/desactivar el cortafuegos. Precedencia: variable de entorno explícita > estado remoto en `fyc_settings` > bloqueado por defecto.
- **S3 · Fuente de datos dinámica.** Las cinco secciones leen de Supabase (`fyc_offers`, `fyc_events`, `fyc_routes`, `fyc_forum_threads`, `fyc_leads_alliances` y tablas de apoyo). Si la tabla está vacía o Supabase no está configurado, se usa el seed local automáticamente.
- **S4 · Escritura en tiempo real.** Candidaturas, inscripciones, hilos, respuestas y leads B2B escriben en las tablas `fyc_*` cuando Supabase está configurado; en su defecto mantienen el almacén en memoria.
- **S5 · API de sincronización segura.** Endpoints `POST /api/sync/{offers,events,routes,threads,alliances,site-lock}` protegidos con `FORMATION_SYNC_TOKEN` (Bearer o `x-sync-token`). Fallan cerrado con 503 si el token no está configurado. Documentados en `docs/webycia-os-sync.md`.

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T1 | S1, S2 | inline | done | `src/lib/site-lock.ts`, `src/proxy.ts`, `/api/unlock`, `/lock`, `robots.ts`, `llms.txt` |
| T2 | S3, S4 | inline | done | `supabase/schema.sql` (`fyc_*`), `src/lib/data/queries.ts`, async pages, API routes |
| T3 | S5 | inline | done | `src/lib/sync.ts` + `/api/sync/{offers,events,routes,threads,alliances,leads,site-lock}`, `docs/webycia-os-sync.md` |
| T4 | S1-S5 | inline | done | `tests/site-lock.test.ts`, `tests/sync.test.ts`, gates green |

## Log

- **L1 (request, verbatim):** «Actúa en modo Fast & Furious a VELOCIDAD DE LA LUZ ... Prepara `formacionycia.com` para recibir su contenido dinámicamente desde `Webycia OS` (vía Supabase / API autenticada) y añade un cortafuegos de pre-lanzamiento configurable: 1. Cortafuegos "En Construcción / Acceso Privado" (`SITE_LOCK_ENABLED`) ... 2. Fuente de datos dinámica conectada a Supabase (`supabase/schema.sql` + API) ... Añade endpoints REST seguros (`/api/sync/*` protegidos con `FORMATION_SYNC_TOKEN`) ...»
- **D1:** Se usa la convención `proxy.ts` de Next.js 16 (runtime Node.js) en lugar de `middleware.ts` deprecado.
- **D2:** El seed sigue siendo la fuente de respaldo cuando una tabla no existe, está vacía o Supabase no está configurado; nunca se rompe el render público.
- **D3:** El estado remoto del cortafuegos vive en `fyc_settings.site_lock_enabled`; `SITE_LOCK_ENABLED` explícito tiene prioridad. Sin configuración, el sitio queda bloqueado (fail closed).
- **E1:** `npm run typecheck`, `npm run lint`, `npm run test` (153 tests) y `npm run build` en verde.
- **E2:** Smoke test con `next start`: `/` → 307 a `/lock` con `X-Robots-Tag: noindex, nofollow`, `robots.txt` con `Disallow: /`, unlock con cookie → 200, `/api/sync/offers` sin token → 401 y con token sin Supabase → 503. Con `SITE_LOCK_ENABLED=false`: `/` → 200, `robots.txt` abierto, `sitemap.xml` 200 y sin `X-Robots-Tag`.
