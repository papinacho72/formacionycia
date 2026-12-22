# Backfill histórico · Memoria arquitectónica (Qué · Por qué · Dónde)

Objetivo: reconstruir la memoria de decisiones de las entregas ya implementadas en este
repositorio cruzando el historial real de `git log` y la documentación existente
(`README.md`, `docs/webycia-os-sync.md`, `odd/tasks/*.md`, `feature_list.json`). Sin inventar
datos: cada entrada cita los commits y archivos que la respaldan.

Alcance: F-001 a F-015. La entrega F-016 (Regla #13, memoria y este backfill) se documenta en
`odd/tasks/f016-regla-13-odd-memoria.md`.

## F-001 · Portada, identidad de marca y gobernanza (`0be1fbe`)

- **Qué:** v1 completa de la plataforma: portada, cinco pilares, SEO/GEO, accesibilidad
  WCAG 2.1 AA, cabeceras de seguridad, CMP con bloqueo previo y seed tipado de la Sierra Oeste.
- **Por qué:** lanzar Formación&cia como comunidad y formación aplicada con Supabase opcional y
  fallback en memoria para desarrollo y tests; sin marcas no reclamadas, cifras inventadas ni
  promesas de empleo (ver `odd/tasks/fundacional.md`).
- **Dónde:** `src/app/page.tsx`, `src/lib/data/*`, `src/lib/seo.ts`,
  `src/components/sections.tsx`, `supabase/schema.sql`, `odd/tasks/fundacional.md`.

## F-002 · Bolsa de prácticas y primer empleo junior (`0be1fbe`)

- **Qué:** bolsa con filtros por municipio/modalidad/tipo/área, modal de detalle y candidatura
  validada con honeypot y rate limit.
- **Por qué:** conectar talento junior local con prácticas y empleo; validación fail-closed y
  persistencia Supabase o fallback en memoria (`odd/tasks/fundacional.md`).
- **Dónde:** `src/app/ofertas/page.tsx`, `src/components/ofertas/OfertasExplorer.tsx`,
  `src/components/ofertas/CandidaturaForm.tsx`, `src/lib/filters.ts`,
  `src/app/api/candidaturas/route.ts`.

## F-003 · Eventos, meetups y talleres (`0be1fbe`)

- **Qué:** agenda mensual por formato, inscripción en un clic y JSON-LD `EducationEvent`.
- **Por qué:** agenda local gratuita presencial/online con inscripción validada y rate-limited
  sobre seed o Supabase.
- **Dónde:** `src/app/eventos/page.tsx`, `src/components/eventos/EventosAgenda.tsx`,
  `src/lib/data/eventos.ts`, `src/app/api/inscripciones/route.ts`.

## F-004 · Rutas formativas y recursos de IA (`0be1fbe`)

- **Qué:** cuatro itinerarios con módulos, entregables, proyecto final y guía descargable en
  `text/plain`; JSON-LD `Course`.
- **Por qué:** formación aplicada desde cero con contenido tipado y guía portátil sin
  dependencias externas.
- **Dónde:** `src/app/rutas-ia/page.tsx`, `src/app/rutas-ia/[slug]/page.tsx`,
  `src/app/rutas-ia/[slug]/guia/route.ts`, `src/lib/data/rutas.ts`, `src/lib/guia.ts`.

## F-005 · Foro y comunidad (`0be1fbe`)

- **Qué:** foro con cuatro categorías, hilos semilla, respuestas, modales accesibles y API
  persistente.
- **Por qué:** comunidad gratuita sin fricción de alta; escritura en Supabase o memoria de
  proceso con validación y rate limit.
- **Dónde:** `src/app/comunidad/page.tsx`, `src/components/comunidad/ComunidadBoard.tsx`,
  `src/lib/data/comunidad.ts`, `src/lib/community-store.ts`,
  `src/app/api/comunidad/hilos/route.ts`.

## F-006 · Empresas, centros formativos y FUNDAE (`0be1fbe`)

- **Qué:** página de alianzas con convenios, talento junior, FUNDAE, red de aliados y
  formulario B2B validado.
- **Por qué:** canal B2B local sin reclamar alianzas no firmadas; solo instituciones o socios
  públicos citados.
- **Dónde:** `src/app/empresas-alianzas/page.tsx`,
  `src/components/alianzas/ContactoEmpresaForm.tsx`, `src/lib/data/alianzas.ts`,
  `src/app/api/contacto-empresa/route.ts`.

## F-007 · Ecosistema propio y paleta Web&cia (`8dc7541`)

- **Qué:** sustitución de referencias externas por Web&cia y Design&cia, nueva paleta
  `ink`/`surface`/`accent`/`cobalt` y revisión de contraste AA.
- **Por qué:** MVP sin convenios firmados con centros externos; eliminar marcas no reclamadas y
  alinear la identidad visual con el ecosistema propio (`odd/tasks/ecosistema-webycia.md`).
- **Dónde:** `src/app/globals.css`, `src/lib/styles.ts`, `src/lib/data/alianzas.ts`,
  `src/lib/data/ofertas.ts`, `src/lib/data/eventos.ts`, `odd/tasks/ecosistema-webycia.md`.

## F-008 · Contenido dinámico Supabase `fyc_*` (`cbf8c33`, `322c7cc`)

- **Qué:** capa de consultas Supabase `fyc_*` con fallback al seed local y `revalidate = 0`
  para servir datos frescos por request.
- **Por qué:** Webycia OS como fuente dinámica sin romper el render público cuando falta
  Supabase o la tabla está vacía.
- **Dónde:** `src/lib/data/queries.ts`, `supabase/schema.sql`, `src/app/page.tsx`,
  `src/app/ofertas/page.tsx`, `src/app/eventos/page.tsx`.

## F-009 · Cortafuegos pre-lanzamiento y API sync Webycia OS (`9cf70ef`)

- **Qué:** cortafuegos configurable por `SITE_LOCK_ENABLED` con cookie de acceso firmada,
  `robots.txt` restrictivo y API `/api/sync/*` protegida con `FORMATION_SYNC_TOKEN`.
- **Por qué:** bloqueo fail-closed antes de abrir el sitio y sincronización segura; precedencia
  variable de entorno > estado remoto en `fyc_settings` > bloqueado, usando `proxy.ts` por
  convención de Next.js 16 (`odd/tasks/webycia-os-supabase.md`).
- **Dónde:** `src/lib/site-lock.ts`, `src/proxy.ts`, `src/lib/sync.ts`,
  `src/app/api/sync/*`, `docs/webycia-os-sync.md`, `odd/tasks/webycia-os-supabase.md`.

## F-010 · Portal del alumno `/mi-campus` (`35ea69a`)

- **Qué:** alta/login reales, campus privado con perfil, rutas, eventos, candidaturas y
  diplomas verificables; sync `/api/sync/students`.
- **Por qué:** convertir los CTA en cuentas reales; cookie HMAC stateless
  `fyc_student_session` con `session_version`, hash scrypt y store Supabase con fallback en
  memoria (`odd/tasks/portal-alumno.md`).
- **Dónde:** `src/lib/student-auth.ts`, `src/lib/student-store.ts`,
  `src/lib/student-types.ts`, `src/app/mi-campus/page.tsx`,
  `src/app/api/sync/students/route.ts`, `odd/tasks/portal-alumno.md`.

## F-011 · Portal Asociado `/portal-asociado` (`cdb61a6`)

- **Qué:** segundo rol privado para empresas y centros con alta en `/empresas-alianzas`,
  ficha, convenio, vacantes y candidatos, alumnos en prácticas y FUNDAE; sync
  `/api/sync/asociados`.
- **Por qué:** separar rol asociado del alumnado con cookie y propósito propios
  (`fyc_associate_session`); publicar vacantes solo con convenio activo e integrarlas en
  `/ofertas` reutilizando `/api/candidaturas` (`odd/tasks/portal-asociado.md`).
- **Dónde:** `src/lib/associate-auth.ts`, `src/lib/associate-store.ts`,
  `src/lib/associate-types.ts`, `src/app/portal-asociado/page.tsx`, `src/lib/data/queries.ts`,
  `src/app/api/sync/asociados/route.ts`, `odd/tasks/portal-asociado.md`.

## F-012 · Puerta de auditoría cruzada pre-push (`d9cea85`, `96749ce`)

- **Qué:** puerta obligatoria de auditoría cruzada antes de cada `git push` y test que fija su
  contrato verbatim.
- **Por qué:** revisión limpia e independiente del diff a publicar sobre árbol limpio y commits
  congelados en cinco categorías (seguridad, pérdida de datos, regresión visual/funcional,
  editorial e higiene SEO); un hallazgo abierto bloquea el push.
- **Dónde:** `AGENTS.md`, `tests/marca-contenido.test.ts`.

## F-013 · Higiene SEO e indexación permanente (`73c7b2a`)

- **Qué:** regla permanente de indexación (`index, follow` + canonical en páginas
  comercial/local/contenido; `noindex` solo utilitarias o 301) y alineación de
  `robots.txt`/`sitemap.xml`, con `/lock` vetado y sitemap dinámico.
- **Por qué:** evitar indexar rutas privadas o utilitarias y mantener coherencia entre robots y
  sitemap cuando cambia el cortafuegos.
- **Dónde:** `AGENTS.md`, `src/app/robots.ts`, `src/app/sitemap.ts`, `tests/seo.test.ts`.

## F-014 · Harness determinista de cierre (`bd2a5ed`, `0e8a394`, `092c223`, `faf44ae`)

- **Qué:** `scripts/harness-check.mjs` y `npm run harness:check` validan techo de `AGENTS.md`,
  inventario, secretos y URLs locales/temporales en menos de dos segundos; cableado en
  `npm run verify` y `feature_list.json`.
- **Por qué:** cierre determinista sin dependencias antes de commit, push o auditoría; detección
  de credenciales por material de valor para evitar falsos positivos en cookies y rutas, con
  escape auditable `harness-check:ignore`.
- **Dónde:** `scripts/harness-check.mjs`, `package.json`, `tests/harness-check.test.ts`,
  `AGENTS.md`, `README.md`, `feature_list.json`.

## F-015 · Gobernanza endurecida y Zero-Trust (`20df201`, `43d1137`)

- **Qué:** reglas Zero-Trust anti-prompt-injection, saneado de entradas públicas (comentarios
  HTML, elementos ocultos, control/zero-width y patrones de inyección) y `.gitignore`
  reforzado para claves y credenciales.
- **Por qué:** tratar todo dato externo como pasivo y reducir la superficie de inyección y fuga
  de secretos.
- **Dónde:** `.gitignore`, `AGENTS.md`, `src/lib/validation.ts`,
  `tests/sanitizacion-entradas.test.ts`.

## Fuentes verificadas

- `git log --reverse --stat` del repositorio: commits `0be1fbe`, `8dc7541`, `cbf8c33`,
  `9cf70ef`, `322c7cc`, `35ea69a`, `cdb61a6`, `d9cea85`, `96749ce`, `73c7b2a`, `bd2a5ed`,
  `0e8a394`, `092c223`, `faf44ae`, `20df201`, `43d1137`.
- Documentación existente: `README.md`, `docs/webycia-os-sync.md`,
  `odd/tasks/fundacional.md`, `odd/tasks/ecosistema-webycia.md`,
  `odd/tasks/webycia-os-supabase.md`, `odd/tasks/portal-alumno.md`,
  `odd/tasks/portal-asociado.md` y `feature_list.json`.
