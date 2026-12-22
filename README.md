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

## Portal asociado (`/portal-asociado`)

Segundo rol privado, separado del alumnado. Pymes, estudios, centros de FP y academias solicitan
el alta en `/empresas-alianzas` (sección «Alta como Entidad Asociada»). La entidad se guarda en
`fyc_associates` con convenio `En validación`, hash scrypt y cookie propia
(`fyc_associate_session`). El acceso se hace desde `/entrar?rol=empresa`; una cookie de alumno
nunca abre el portal asociado y viceversa.

El portal muestra la ficha corporativa editable (datos, sede y aulas), el estado del convenio, las
vacantes con sus candidatos y el seguimiento de alumnos en prácticas y formaciones FUNDAE. Las
vacantes recorren `borrador → revisión → publicada/cerrada`; al publicarse aparecen en `/ofertas`
con el mismo formulario de candidatura. Webycia OS valida el convenio y provisiona ofertas,
alumnos y formaciones con `POST /api/sync/asociados`.

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servidor de producción |
| `npm run typecheck` | TypeScript estricto, sin emitir |
| `npm run lint` | ESLint (Next core-web-vitals) |
| `npm run test` | Vitest + Testing Library |
| `npm run harness:check` | Invariantes de cierre: techo de AGENTS.md, inventario, secretos y URLs locales |
| `npm run verify` | Las puertas de calidad en orden |

## Rutas

- `/` · portada, métricas, cinco pilares, ecosistema Web&cia × Design&cia y testimonios
- `/ofertas` · bolsa junior con filtros, modal de detalle y candidatura
- `/eventos` · agenda por mes y formato con inscripción en un clic
- `/rutas-ia` · cuatro itinerarios; `/rutas-ia/[slug]` y guía descargable
- `/comunidad` · categorías, hilos, respuestas y presentaciones
- `/empresas-alianzas` · convenios, talento, FUNDAE, alta de entidad asociada y formulario B2B
- `/unirme` · alta real de alumno con consentimiento RGPD
- `/entrar` · acceso por rol: alumno (`/mi-campus`) o empresa/centro (`/portal-asociado`)
- `/mi-campus` · área privada: perfil, rutas, eventos, candidaturas y diplomas
- `/mi-campus/diplomas/[code]` · diploma imprimible verificable
- `/portal-asociado` · área privada de la entidad: ficha, vacantes, candidatos, alumnos y FUNDAE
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

Este proyecto sigue la **Regla F&F #11 (Módulos ≤ 250 líneas · Spec-Driven Development)**:
cada archivo nuevo tiene una única responsabilidad y no supera las 250 líneas; si una feature
crece más, se divide en submódulos cohesivos antes de escribir código. Detalle en
[`AGENTS.md`](./AGENTS.md) · «Regla Fast & Furious #11».

Convenciones y puertas de calidad: [`AGENTS.md`](./AGENTS.md).
Inventario de producto: [`feature_list.json`](./feature_list.json).
Bitácora: [`odd/tasks/fundacional.md`](./odd/tasks/fundacional.md).

## Regla Fast & Furious #12: Ingeniería de Contexto & Contrato de Evidencia (Anti-Context Rot)

1. **Escritorio limpio (Anti-Context Rot & Lost in the Middle):** usar `/new` entre entregas
   independientes, no acumular borradores contradictorios en el historial y mantener activos solo
   los MCP/tools estrictamente necesarios para evitar sobrecarga de tokens.
2. **Determinismo sobre IA:** priorizar scripts, validaciones estáticas (`typecheck`, `lint`,
   `build`) y comparadores deterministas frente a delegar comprobaciones mecánicas a un agente.
3. **Contrato de Evidencia en Subagentes y Auditorías:** toda revisión delegada debe devolver
   siempre 4 puntos verificables: (a) Qué encontró, (b) Ubicación exacta (`archivo:línea`),
   (c) Qué prueba o comando ejecutó y (d) Qué quedó sin verificar.

## Privacidad

CMP propio con bloqueo previo: ninguna categoría no esencial (analítica, preferencias,
comunicaciones) se activa sin consentimiento explícito. La decisión se versiona y puede
revocarse desde el pie de página. Ver `/legal/cookies`.
