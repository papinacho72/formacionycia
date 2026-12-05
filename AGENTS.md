# AGENTS.md — Formación&cia

Operational contract for agents. Read it before writing code.

## 1. Brand contract (non-negotiable)

- Exact name: **Formación&cia** — ampersand, lowercase “c”. Never “Formación y Cía”, “Formacion&Cia” or “Formacioncia” in UI copy.
- Third pillar of **Web&cia · Design&cia · Formación&cia**. Link siblings in the footer with `rel="noopener noreferrer"`.
- Tagline: “Tu carrera tech y tu salto en IA empiezan aquí · Comunidad, prácticas y formación aplicada en Valdemorillo y la Sierra Oeste de Madrid”.
- Voice: warm, direct, senior-mentor. Spanish (es-ES) for UI and editorial content. No hype, no invented metrics, no promises of employment.
- Technical artifacts (code, identifiers, commit subjects, comments) are English unless a file is user-facing copy.
- Palette (Web&cia): slate ink for type (`ink-*`: `#0F172A` headings, `#475569` body), white/grey surfaces (`surface-*`: `#FFFFFF`, `#F8FAFC`, `#F1F5F9`, border `#E2E8F0`), orange primary action (`accent-*`: `#F97316`, hover `#EA580C`) and cobalt secondary accent (`cobalt-*`: `#2563EB`, slate `#334155`). Orange buttons use `ink-950` text for AA (7.4:1); never white text on `accent-500/600`. No green, no cream. Display type is serif; body is sans.

## 2. Product map

| Pillar | Route | Purpose |
| --- | --- | --- |
| Portada | `/` | Value proposition, metrics, 5 pillars, stories |
| 1. Bolsa | `/ofertas` | Filters, detail modal, application API |
| 2. Agenda | `/eventos` | Agenda by month/format; registration API |
| 3. Rutas IA | `/rutas-ia`, `/rutas-ia/[slug]` | Four itineraries + text guide `/rutas-ia/[slug]/guia` |
| 4. Comunidad | `/comunidad` | Categories, threads, replies, new-thread modal |
| 5. Alianzas | `/empresas-alianzas` | Convenios, talent, FUNDAE, allies, alta de Entidad Asociada |
| Portal Asociado | `/portal-asociado` | Empresas y centros: ficha, convenio, vacantes, candidatos, alumnos, FUNDAE |
| Legal | `/legal/{aviso-legal,privacidad,cookies}` | RGPD/LOPDGDD, CMP |

APIs: `POST /api/candidaturas`, `POST /api/inscripciones`, `GET|POST /api/comunidad/hilos`, `POST /api/comunidad/hilos/[id]/respuestas`, `POST /api/contacto-empresa`, `POST /api/asociados/{registro,login,logout}`, `GET /api/asociados/sesion`, `PATCH /api/asociados/perfil`, `POST /api/asociados/ofertas`, `PATCH /api/asociados/ofertas/[id]`, `POST /api/sync/asociados`. All are rate-limited, validated and fail closed.

Private roles: `/mi-campus` (`fyc_student_session`) and `/portal-asociado` (`fyc_associate_session`). Sessions are role-tagged and never interchangeable; `/entrar` selects the role.

## 3. Stack and architecture

- Next.js App Router, React 19, TypeScript strict (`noUncheckedIndexedAccess`), Tailwind CSS v4 (CSS-first `@theme`), Vitest + Testing Library, optional Supabase.
- Default to Server Components. Add `"use client"` only for state, effects, refs or browser APIs.
- Content lives in `src/lib/data/*`, types in `src/lib/types.ts`. Never hardcode listing data in components.
- Supabase: `src/lib/supabase.ts` returns a server client or `null`; when `null`, forms use process memory and content uses seed data. Persistence lives in `supabase/schema.sql` (RLS on, writes only via service role).
- Shared UI: `src/components/sections.tsx`, `src/components/icons.tsx`, class tokens in `src/lib/styles.ts`. Reuse them; do not invent per-page button or badge styles.
- SEO/GEO helpers: `src/lib/seo.ts`. Every page declares its own canonical. Sitemap, robots and `llms.txt` are generated.
- Email is never rendered literally: `src/lib/email.ts` assembles it at runtime; use `<ObfuscatedEmail />`.

## 4. Fast & Furious workflow

1. Read the relevant code before proposing changes.
2. Small, understood change → execute inline. Large, multi-session work → track in `odd/tasks/` and commit work units of ~400 authored lines.
3. Test-first: observe RED, implement GREEN, refactor green. If no runnable test is meaningful, state the exception and run structural checks.
4. Do not stop to ask for permission on in-scope, already-authorized steps. Stop only for real product decisions, consent, destructive actions or missing proof.
5. Conventional Commits, English, no AI attribution, no `Co-Authored-By`.

## 5. Quality gates (must all pass)

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

### Accessibility — WCAG 2.1 AA
- `<html lang="es">`, one `<h1>` per page, logical heading order.
- Landmarks: `<header>`, `<nav aria-label>`, `<main id="contenido">`, `<footer>`; skip link first in DOM.
- Every input has a visible `<label>`; errors use `aria-describedby` + `aria-invalid`; live regions for result counts.
- Modals: `role="dialog"`, `aria-modal="true"`, labelled by a real heading, Escape closes, focus trapped and restored, body scroll locked.
- Contrast ≥ 4.5:1 for body text and ≥ 3:1 for large text/UI. Never rely on color alone.
- `prefers-reduced-motion` respected; visible `:focus-visible` ring everywhere; primary actions ≥ 44px.

### SEO
- Per-page `title` (≤ 60 chars), description, canonical, OpenGraph/Twitter.
- JSON-LD only from typed builders serialized with `serializeJsonLd`: `EducationalOrganization`, `WebSite`, `FAQPage`, `Course`, `EducationEvent`, `BreadcrumbList`.
- `sitemap.xml`, `robots.txt`, `llms.txt`, `manifest`, `opengraph-image` must stay valid.
- No index for `/api/*`.

### Higiene SEO & Indexación (regla permanente)
- Toda página comercial, local o de contenido emite `index, follow` y un `canonical` absoluto.
- `noindex` solo en páginas utilitarias (confirmación, 404) o redirecciones `301`; nunca en una ruta comercial.
- `robots.txt` y `sitemap.xml` deben coincidir: toda ruta con `noindex` queda vetada en robots y fuera del sitemap; toda ruta indexable aparece en el sitemap.

### GEO
- Factual, citable content: exact municipality names, verifiable free-price policy, real partner names only if public.
- `llms.txt` must include the five pillars, four routes, factual Q&A and citation policy.
- Never invent statistics. Every metric shown in the UI must come from `src/lib/data/comunidad.ts` and be framed as community data.

### Security and privacy
- Security headers in `next.config.ts`: CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP/CORP.
- Validate and sanitize every body (`src/lib/validation.ts`); cap body size; honeypot `website`; per-IP rate limit.
- No secrets in client code. Only `NEXT_PUBLIC_*` may reach the browser.
- Do not add `dangerouslySetInnerHTML` except the typed JSON-LD path. Do not use `eval`, `new Function` or remote scripts.
- CMP blocks all non-essential storage until explicit consent (`src/lib/consent.ts`). Consent is versioned and revocable.
- Personal data: minimum fields, documented purpose, retention in the privacy page.

## 6. Content and data rules

- Seed data is fictional except public institutions/partners explicitly cited; never attach invented quotes to real people.
- MVP rule: no external brand or centre without a signed agreement. Ecosystem messaging uses Web&cia and Design&cia only; local centre alliances stay open and unclaimed.
- Dates are ISO `YYYY-MM-DD`; render with `src/lib/format.ts` (`Europe/Madrid`).
- Adding an offer/event/route requires: type-safe data, unique `id`/`slug`, tests, and sitemap entry when it creates a route.
- All user-facing strings in Spanish, neutral register; UI labels short and action-oriented.

## 7. Definition of done

Change implemented + focused test + full gates green + docs/help text updated + responsive check at 390px/1280px + no console errors. Report failed, skipped or pending checks explicitly.

## 8. Known limits (v1)

- Community writes are in-memory without Supabase credentials; wire `SUPABASE_SERVICE_ROLE_KEY` for durable storage.
- Transactional email is not sent yet; forms return confirmation copy.
- Pending: e2e browser suite, real analytics provider behind consent, image assets for partners.

## Puerta de Auditoría Cruzada (Antes de cada git push)

**Obligatorio antes de cada `git push`, incluido `origin/main`.** Sobre árbol limpio y commits congelados, un auditor limpio, sin contexto de la implementación, audita el diff a publicar (`git diff origin/main...HEAD`) en cinco categorías (**seguridad**, **pérdida de datos**, **regresión visual/funcional**, **editorial** e **higiene SEO**) conforme a §1, §3, §4, §5, §6 y §7. Corrige todo hallazgo y re-audita antes de publicar: uno abierto bloquea el push. Reporta `Audit: PASS` con SHA auditado y hallazgos, o `Audit: BLOCKED`.
