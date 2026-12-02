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
