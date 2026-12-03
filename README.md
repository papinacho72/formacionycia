# Formación&cia

Comunidad tecnológica gratuita, cantera de talento junior, hub de eventos locales y plataforma
de formación aplicada en IA para **Valdemorillo y la Sierra Oeste de Madrid**. Tercer pilar del
ecosistema **Web&cia · Design&cia · Formación&cia**.

## Arranque

```bash
npm install
npm run dev        # http://localhost:3000
```

Sin variables de entorno la web funciona con el dataset curado de la Sierra Oeste y un almacén
comunitario en memoria. Para persistencia real:

```bash
cp .env.example .env.local
# rellena NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY
# ejecuta supabase/schema.sql en tu proyecto Supabase
```

## Cortafuegos de pre-lanzamiento

Mientras `SITE_LOCK_ENABLED` sea `true` o no esté definido, todas las rutas públicas
muestran la pantalla **«Formación&cia · En construcción (Acceso privado de equipo y aliados)»**.
El acceso se abre con `SITE_ACCESS_PASSWORD` y la cookie firmada resultante. En ese estado se
emite `X-Robots-Tag: noindex, nofollow` y un `robots.txt` restrictivo que bloquea buscadores y
rastreadores de IA. Para abrir el sitio públicamente, define `SITE_LOCK_ENABLED=false` o usa la
API remota de sincronización.

En local, si solo quieres navegar mientras desarrollas, añade a `.env.local`:

```bash
SITE_LOCK_ENABLED=false
```

## Contenido dinámico desde Webycia OS

Las cinco secciones leen de Supabase (`fyc_offers`, `fyc_events`, `fyc_routes`,
`fyc_forum_threads`, `fyc_alliances` + `fyc_leads_alliances`) y caen al seed local cuando una
tabla está vacía o Supabase no está configurado. La API autenticada `/api/sync/*` permite a
Webycia OS crear, actualizar, publicar y conmutar el cortafuegos. Contrato completo en
[`docs/webycia-os-sync.md`](./docs/webycia-os-sync.md).

## Portal del alumno (`/mi-campus`)

`Unirme gratis a la comunidad` y `Entrar` abren el alta y el acceso reales. Las cuentas viven en
`fyc_students` con hash scrypt de contraseña, consentimiento RGPD y una cookie de sesión firmada
(`fyc_student_session`, HTTP-only). Sin Supabase, el portal usa un almacén en memoria para que el
desarrollo local y los tests funcionen. Define `FORMATION_SESSION_SECRET` en producción.

El campus muestra perfil editable, rutas con progreso, eventos inscritos, candidaturas y diplomas
verificables (`FYC-2026-XXXX`). Webycia OS provisiona matrículas y diplomas con
`POST /api/sync/students` y, si `WEBYCIA_OS_WEBHOOK_URL` está definido, recibe el evento de alta
al instante. Contrato en [`docs/webycia-os-sync.md`](./docs/webycia-os-sync.md).

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servidor de producción |
| `npm run typecheck` | TypeScript estricto, sin emitir |
| `npm run lint` | ESLint (Next core-web-vitals) |
| `npm run test` | Vitest + Testing Library |
| `npm run verify` | Las cuatro puertas en orden |

## Rutas

- `/` · portada, métricas, cinco pilares, ecosistema Web&cia × Design&cia y testimonios
- `/ofertas` · bolsa junior con filtros, modal de detalle y candidatura
- `/eventos` · agenda por mes y formato con inscripción en un clic
- `/rutas-ia` · cuatro itinerarios; `/rutas-ia/[slug]` y guía descargable
- `/comunidad` · categorías, hilos, respuestas y presentaciones
- `/empresas-alianzas` · convenios, talento, FUNDAE y formulario B2B
- `/unirme` · alta real de alumno con consentimiento RGPD
- `/entrar` · inicio de sesión de alumno
- `/mi-campus` · área privada: perfil, rutas, eventos, candidaturas y diplomas
- `/mi-campus/diplomas/[code]` · diploma imprimible verificable
- `/legal/*` · aviso legal, privacidad y cookies
- `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/manifest.webmanifest`, `/opengraph-image`

## Arquitectura

```text
src/app/            rutas App Router y API handlers
src/components/     UI compartida y componentes interactivos
src/lib/data/       seed tipado de la Sierra Oeste
src/lib/            SEO, validación, consentimiento, filtros, Supabase
supabase/schema.sql esquema PostgreSQL con RLS
tests/              Vitest: marca, SEO/GEO, a11y, seguridad, API
```

Convenciones y puertas de calidad: [`AGENTS.md`](./AGENTS.md).
Inventario de producto: [`feature_list.json`](./feature_list.json).
Bitácora: [`odd/tasks/fundacional.md`](./odd/tasks/fundacional.md).

## Privacidad

CMP propio con bloqueo previo: ninguna categoría no esencial (analítica, preferencias,
comunicaciones) se activa sin consentimiento explícito. La decisión se versiona y puede
revocarse desde el pie de página. Ver `/legal/cookies`.
