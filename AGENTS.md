# AGENTS.md — Formación&cia

Operational contract. Read it before writing code.

## 1. Brand contract (non-negotiable)

- Exact name: **Formación&cia** — ampersand, lowercase “c”. Never “Formación y Cía”, “Formacion&Cia” or “Formacioncia” in UI copy.
- Third pillar of **Web&cia · Design&cia · Formación&cia**. Link siblings in the footer with `rel="noopener noreferrer"`.
- Tagline: “Tu carrera tech y tu salto en IA empiezan aquí · Comunidad, prácticas y formación aplicada en Valdemorillo y la Sierra Oeste de Madrid”.
- Voice: warm, direct, senior-mentor. Spanish (es-ES) for UI and editorial content. No hype, no invented metrics, no promises of employment.
- Technical artifacts (code, identifiers, commit subjects, comments) are English unless a file is user-facing copy.
- Palette (Web&cia): `ink-*` slate type (`#0F172A` headings, `#475569` body), `surface-*` white/grey (`#FFFFFF`, `#F8FAFC`, `#F1F5F9`, border `#E2E8F0`), orange `accent-*` (`#F97316`, hover `#EA580C`) and cobalt `cobalt-*` (`#2563EB`, slate `#334155`). Orange buttons use `ink-950` text for AA; never white on `accent-500/600`. No green, no cream. Serif display; sans body.

## 2. Product map

| Pillar | Route | Purpose |
| --- | --- | --- |
| Portada | `/` | Value prop, metrics, 5 pillars, stories |
| 1. Bolsa | `/ofertas` | Filters, modal, applications |
| 2. Agenda | `/eventos` | Month/format agenda; registration API |
| 3. Rutas IA | `/rutas-ia`, `/rutas-ia/[slug]` | Four itineraries + guide `/rutas-ia/[slug]/guia` |
| 4. Comunidad | `/comunidad` | Categories, threads, replies, new-thread modal |
| 5. Alianzas | `/empresas-alianzas` | Convenios, talent, FUNDAE, allies, alta Entidad Asociada |
| Portal Asociado | `/portal-asociado` | Empresas y centros: ficha, convenio, vacantes, candidatos, alumnos, FUNDAE |
| Legal | `/legal/{aviso-legal,privacidad,cookies}` | RGPD/LOPDGDD, CMP |

APIs: `POST /api/candidaturas`, `POST /api/inscripciones`, `GET|POST /api/comunidad/hilos`, `POST /api/comunidad/hilos/[id]/respuestas`, `POST /api/contacto-empresa`, `POST /api/asociados/{registro,login,logout}`, `GET /api/asociados/sesion`, `PATCH /api/asociados/perfil`, `POST /api/asociados/ofertas`, `PATCH /api/asociados/ofertas/[id]`, `POST /api/sync/asociados`. All rate-limited, validated, fail closed.

Private roles: `/mi-campus` (`fyc_student_session`) and `/portal-asociado` (`fyc_associate_session`); role-tagged and never interchangeable. `/entrar` selects the role.

## 3. Stack and architecture

- Next.js App Router, React 19, TypeScript strict (`noUncheckedIndexedAccess`), Tailwind v4 (CSS-first `@theme`), Vitest + Testing Library, optional Supabase.
- Server Components by default; `"use client"` only for state, effects, refs or browser APIs.
- Content in `src/lib/data/*`, types in `src/lib/types.ts`. Never hardcode listing data in components.
- Supabase: `src/lib/supabase.ts` returns a server client or `null`; when `null`, forms use process memory and seed data. Persistence in `supabase/schema.sql` (RLS on, service-role writes only).
- Shared UI: `src/components/sections.tsx`, `src/components/icons.tsx`, class tokens in `src/lib/styles.ts`. Reuse; do not invent per-page button/badge styles.
- SEO/GEO helpers: `src/lib/seo.ts`. Every page declares its canonical; sitemap, robots and `llms.txt` are generated.
- Email never literal: `src/lib/email.ts` assembles at runtime; use `<ObfuscatedEmail />`.

## 4. Fast & Furious workflow

1. Read relevant code before proposing changes.
2. Small understood change → inline. Large/multi-session → track in `odd/tasks/`, commit ~400 authored lines per unit.
3. Test-first: RED, GREEN, refactor. If no runnable test is meaningful, state the exception and run structural checks.
4. Do not ask permission for in-scope, already-authorized steps. Stop only for product decisions, consent, destructive actions or missing proof.
5. Conventional Commits, English, no AI attribution, no `Co-Authored-By`.

### Reglas inquebrantables

- Verificación objetiva: ejecuta typecheck, lint, tests focalizados y build antes de cerrar; muestra salida real.
- Integridad de pruebas: prohibido editar tests existentes solo para que pasen; corrige el código real.
- Blindaje de secretos (Regla Deny): prohibido leer, modificar, imprimir o commitear `.env*`, claves privadas, tokens o credenciales.
- Higiene de contexto: specs acotadas por entrega y revisión independiente del diff antes de commit.

## 5. Quality gates (must all pass)

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run harness:check # obligatorio antes de commit, push y auditoría
```

### Accessibility — WCAG 2.1 AA
- `<html lang="es">`, one `<h1>` per page, logical heading order.
- Landmarks (`<header>`, `<nav aria-label>`, `<main id="contenido">`, `<footer>`); skip link first in DOM.
- Visible `<label>` per input; errors with `aria-describedby` + `aria-invalid`; live regions for result counts.
- Modals: `role="dialog"`, `aria-modal="true"`, labelled by real heading, Escape closes, focus trapped/restored, scroll locked.
- Contrast ≥ 4.5:1 body, ≥ 3:1 large text/UI; never rely on color alone.
- `prefers-reduced-motion` respected; visible `:focus-visible`; primary actions ≥ 44px.

### SEO
- Per-page `title` (≤ 60 chars), description, canonical, OpenGraph/Twitter.
- JSON-LD only via typed builders + `serializeJsonLd`: `EducationalOrganization`, `WebSite`, `FAQPage`, `Course`, `EducationEvent`, `BreadcrumbList`.
- `sitemap.xml`, `robots.txt`, `llms.txt`, `manifest`, `opengraph-image` stay valid; no index for `/api/*`.

### Higiene SEO & Indexación (regla permanente)
- Toda página comercial, local o de contenido emite `index, follow` y un `canonical` absoluto.
- `noindex` solo en páginas utilitarias (confirmación, 404) o redirecciones `301`; nunca en una ruta comercial.
- `robots.txt` y `sitemap.xml` deben coincidir: toda ruta con `noindex` queda vetada en robots y fuera del sitemap; toda ruta indexable aparece en el sitemap.

### GEO
- Factual, citable: exact municipality names, verifiable free-price policy, real partner names only if public.
- `llms.txt` includes the five pillars, four routes, factual Q&A and citation policy.
- Never invent statistics; UI metrics come from `src/lib/data/comunidad.ts` and are framed as community data.

### Security and privacy
- Security headers in `next.config.ts`: CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP/CORP.
- Validate/sanitize every body (`src/lib/validation.ts`), cap size, honeypot `website`, per-IP rate limit.
- No secrets in client code; only `NEXT_PUBLIC_*` reaches the browser.
- `dangerouslySetInnerHTML` only via typed JSON-LD; no `eval`, `new Function` or remote scripts.
- CMP (`src/lib/consent.ts`) blocks non-essential storage until explicit consent; versioned, revocable.
- Personal data: minimum fields, documented purpose, retention on the privacy page.

## 6. Content and data rules

- Seed data fictional except public institutions/partners cited; never attach invented quotes to real people.
- MVP: no external brand/centre without signed agreement. Ecosystem messaging uses Web&cia and Design&cia only; local centre alliances stay open and unclaimed.
- Dates ISO `YYYY-MM-DD`, rendered via `src/lib/format.ts` (`Europe/Madrid`).
- New offer/event/route: type-safe data, unique `id`/`slug`, tests, sitemap entry when it creates a route.
- User-facing strings in Spanish, neutral register; UI labels short and action-oriented.

## 7. Definition of done

Change implemented + focused test + full gates + docs/help updated + responsive check at 390px/1280px + no console errors. Report failed, skipped or pending checks.

## 8. Known limits (v1)

- Community writes in-memory without Supabase; wire `SUPABASE_SERVICE_ROLE_KEY` for persistence.
- No transactional email yet; forms return confirmation copy.
- Pending: e2e suite, consent-gated analytics, partner image assets.

## Puerta de Auditoría Cruzada (Antes de cada git push)

**Obligatorio antes de cada `git push`, incluido `origin/main`.** Sobre árbol limpio y commits congelados, un auditor limpio, sin contexto de la implementación, audita el diff a publicar (`git diff origin/main...HEAD`) en cinco categorías (**seguridad**, **pérdida de datos**, **regresión visual/funcional**, **editorial** e **higiene SEO**) conforme a §1, §3, §4, §5, §6 y §7. Corrige todo hallazgo y re-audita antes de publicar: uno abierto bloquea el push. Reporta `Audit: PASS` con SHA auditado y hallazgos, o `Audit: BLOCKED`.
