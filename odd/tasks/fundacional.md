# Bitácora fundacional · Formación&cia v1

Objetivo: construir la v1 completa de Formación&cia (formacionycia.com) como tercer pilar
del ecosistema Web&cia · Design&cia · Formación&cia, con comunidad gratuita, bolsa junior,
agenda local, rutas de IA aplicada, foro y alianzas con centros y pymes de la Sierra Oeste.

Rama: `main` · Estrategia de entrega: commit inicial único de v1 · Runner: Vitest.
Estado: implementación completa, puertas de calidad en ejecución.

## Specs

- **S1 · Identidad y gobernanza.** Marca exacta `Formación&cia`; `AGENTS.md` ≤ 8.600 bytes;
  `feature_list.json` con F-001..F-006; bitácora fundacional; ecosistema en cabecera/footer.
- **S2 · Stack.** Next.js App Router, TypeScript estricto, Tailwind CSS, Supabase opcional con
  seed de la Sierra Oeste y `supabase/schema.sql` limpio.
- **S3 · Cinco pilares.** Portada, `/ofertas` con filtros y candidatura, `/eventos` con
  inscripción, `/rutas-ia` con cuatro itinerarios y guías descargables, `/comunidad` con hilos
  y respuestas, `/empresas-alianzas` con convenios y FUNDAE.
- **S4 · Excelencia técnica.** SEO (sitemap, robots, llms.txt, OpenGraph, JSON-LD
  EducationalOrganization/FAQPage/Course/Event), WCAG 2.1 AA, cabeceras de seguridad, email
  ofuscado, CMP con bloqueo previo.
- **S5 · Verificación.** `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`.
- **S6 · Publicación.** `git init`, rama `main`, remoto `papinacho72/formacionycia`, commit
  inicial limpio y `git push -u origin main`.

## Tasks

- [x] T1 · Scaffold Next.js 16 + TS estricto + Tailwind 4 + Vitest (S2)
- [x] T2 · Tipos, seed de ofertas/eventos/rutas/comunidad/alianzas y utilidades (S2, S3)
- [x] T3 · Sistema de diseño, cabecera, footer, CMP y páginas legales (S1, S4)
- [x] T4 · Portada con propuesta de valor, métricas, pilares, sinergia y testimonios (S3)
- [x] T5 · Bolsa de prácticas con filtros, modal y API de candidaturas (S3)
- [x] T6 · Agenda de eventos con inscripción y JSON-LD (S3, S4)
- [x] T7 · Rutas IA, páginas de detalle y guías descargables (S3)
- [x] T8 · Foro con hilos, respuestas y API persistente en memoria/Supabase (S3)
- [x] T9 · Empresas, centros, FUNDAE y formulario B2B (S3)
- [x] T10 · SEO/GEO, seguridad, accesibilidad, pruebas y esquema SQL (S4, S5)
- [x] T11 · Puertas de calidad verdes y push inicial (S5, S6)

## Log

### L1 · Petición original

> Actúa en modo Fast & Furious a VELOCIDAD DE LA LUZ (ejecución directa y autónoma sin pedir
> confirmaciones intermedias; ejecuta `npm run typecheck`, `npm run lint`, tests unitarios y
> `npm run build` al finalizar para verificar que todo compila al 100 %):
>
> Construye desde cero la v1 completa de **`Formación&cia` (`https://formacionycia.com`)**, el
> tercer pilar oficial del ecosistema **`Web&cia` · `Design&cia` · `Formación&cia`**, concebido
> como **comunidad tecnológica gratuita, cantera de talento junior, hub de eventos locales y
> plataforma de formación aplicada en IA** para **Valdemorillo y toda la Sierra Oeste de Madrid**
> (inspirada en el espíritu cercano y práctico de Primer Commit, pero anclada en la Sierra Oeste
> y en el respaldo técnico del ecosistema Web&cia · Design&cia y las pymes de la zona).
>
> 1. **Entorno Fast & Furious & Gobernanza del Repositorio (obligatorio):** `AGENTS.md`
>    (≤ 8.600 bytes) con reglas editoriales, marca, arquitectura, flujo y puertas de calidad;
>    `feature_list.json` con F-001 a F-006 y `odd/tasks/` con la bitácora fundacional; tests
>    unitarios con Vitest y verificación automática de SEO, GEO, accesibilidad WCAG 2.1 AA y
>    seguridad.
> 2. **Stack Técnico:** Next.js App Router, TypeScript estricto, Tailwind CSS y Supabase con
>    fallback/seed realista de la Sierra Oeste y esquema SQL en `supabase/schema.sql`.
> 3. **Identidad Visual:** marca exacta `Formación&cia`; estética luminosa, académica y
>    tecnológica (azul profundo + esmeralda/ámbar); cabecera con 5 pilares y botón
>    `Unirme gratis a la comunidad`; footer con ecosistema, `hola@formacionycia.com`, legal
>    RGPD/Cookies y banner CMP con bloqueo previo.
> 4. **Cinco Pilares:** Portada; `/ofertas` con filtros por municipio, modalidad, tipo y área,
>    modal y candidatura; `/eventos` con inscripción en un clic; `/rutas-ia` con cuatro rutas
>    (IA para negocio, fullstack con agentes, data science, ciberseguridad/RGPD) y guías
>    descargables; `/comunidad` con categorías, hilos y respuestas persistentes;
>    `/empresas-alianzas` con convenios, talento junior y FUNDAE.
> 5. **Excelencia Técnica:** SEO (sitemap, robots, llms.txt, OpenGraph, JSON-LD
>    EducationalOrganization + FAQPage), WCAG 2.1 AA (`lang="es"`, landmarks, contraste, alt,
>    labels), email ofuscado y cabeceras de seguridad en `next.config`.
> 6. **Git:** `git init`, `branch -M main`, remoto
>    `https://github.com/papinacho72/formacionycia.git`, commit inicial y push.

### L2 · Decisiones de implementación

- Tailwind v4 con `@theme` y tokens `ink/accent/cobalt/surface`; tipografía serif de sistema
  para titulares (sin dependencia de red en build).
- Datos de demostración tipados en `src/lib/data/*`; 12 ofertas, 9 eventos, 4 rutas, 6 hilos,
  8 aliados. Empresas ficticias salvo referencias públicas (Web&cia, Design&cia, ayuntamientos).
- Persistencia: Supabase si hay credenciales; si no, memoria de proceso para el foro y cola de
  formularios. Documentado en AGENTS.md y en la portada de la comunidad.
- CMP propio sin dependencias: consentimiento versionado (`fyc-consent`), bloqueo previo total
  de analítica y preferencias, reapertura desde el footer.
- Email ofuscado: se ensambla en cliente tras la hidratación; el HTML servido no contiene la
  dirección completa.
- Guías de rutas servidas como `text/plain` descargable en `/rutas-ia/[slug]/guia`.

### L3 · Verificación

- **TypeScript**: `npm run typecheck` en verde con `strict` y `noUncheckedIndexedAccess`.
- **Lint**: `npm run lint` en verde (ESLint 9 + `eslint-config-next` core-web-vitals).
- **Tests**: 11 archivos / 128 pruebas en verde con Vitest 5 + Testing Library, cubriendo marca,
  SEO/GEO, validación, filtros, consentimiento, API, comunidad, seguridad, guías y accesibilidad.
- **Build**: `npm run build` en verde — 24 páginas estáticas/SSG, 5 endpoints dinámicos y las
  cuatro guías descargables prerenderizadas.
- **axe-core (WCAG 2.1 AA)**: 10 estados de escritorio/tablet (incluida la portada con CMP
  visible en móvil) y 8 estados móviles/modales, con **0 violaciones**.
- **E2E real en Chromium**: candidatura, inscripción a evento, creación de hilo + respuesta,
  contacto B2B, CMP (aceptar todo) y menú móvil, sin errores de consola.
- **Responsive**: 8 rutas × 5 anchos (320, 390, 768, 1024, 1280), sin desbordamiento horizontal.
- **Privacidad**: el HTML servido no contiene la dirección de correo literal; canonical propio
  y OpenGraph con imagen en todas las páginas; datos estructurados sin email.
- **Auditoría visual**: capturas headless de portada, ofertas, eventos, rutas, comunidad,
  empresas, detalle de ruta, modales y estados móviles.
- Limitación conocida: sin credenciales de Supabase el foro y los formularios usan memoria de
  proceso; el esquema SQL y las políticas RLS están listos para producción.

### L4 · Siguiente paso

- Conectar credenciales de Supabase, ejecutar `supabase/schema.sql`, sustituir el seed por
  consultas y activar correo transaccional. Añadir suite e2e de navegador y assets de aliados.
