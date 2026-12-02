# Iteración · Ecosistema propio y paleta Web&cia

Objetivo: alinear Formación&cia con la identidad visual de Web&cia y con el ecosistema real en
fase MVP, eliminando cualquier referencia a centros externos sin convenio firmado. Rama `main`,
entrega en un único commit de trabajo, runner `vitest`.

## Specs

- **S1 · Sin referencias externas no firmadas.** Ningún archivo de `src/`, `AGENTS.md`,
  `README.md`, `feature_list.json` ni `odd/tasks/` menciona «la marca externa». El mensaje de ecosistema
  usa solo Web&cia y Design&cia; las alianzas con centros de FP, academias y pymes de la Sierra
  Oeste quedan abiertas y sin reclamar.
- **S2 · Bloque de sinergia en portada.** El bloque pasa de «la marca externa × Formación&cia» a
  «Web&cia × Design&cia × Formación&cia», centrado en proyectos reales de ingeniería IA, producto
  digital y diseño UX/UI en los estudios de Valdemorillo, con incorporación abierta de pymes y
  centros formativos.
- **S3 · Pilar 05 y `/empresas-alianzas`.** Los textos hablan de «alianzas abiertas con centros de
  FP, academias y pymes de la Sierra Oeste, respaldadas por la ingeniería de Web&cia y Design&cia».
- **S4 · Bolsa, agenda, comunidad y testimonios.** La práctica curricular pertenece a `Web&cia`
  (`empresaTipo: "Estudio digital"`), los eventos usan los estudios Web&cia y Design&cia como
  sede y ponentes, y el testimonio de Carmen Díez cita Web&cia.
- **S5 · Paleta Web&cia.** Tokens `ink`/`surface`/`accent`/`cobalt`: blanco `#FFFFFF`, grises
  `#F8FAFC`/`#F1F5F9`, navy `#0F172A`/`#090D16`, naranja `#F97316` (hover `#EA580C`) y cobalto
  `#2563EB`. Sin verde ni crema. Texto sobre naranja en `ink-950` (7.4:1) y enlaces en
  `accent-700` (5.2:1) para WCAG 2.1 AA.
- **S6 · Gobernanza.** `AGENTS.md` ≤ 8.600 bytes, `feature_list.json` actualizado a 1.1.0 y esta
  bitácora en `odd/tasks/`.

## Tasks

| ID | Specs | Ruta | Estado |
| --- | --- | --- | --- |
| T1 | S1, S6 | inline | Hecho · tests de guarda en `tests/marca-contenido.test.ts` (RED observado, 7 fallos) |
| T2 | S1, S2, S3, S4 | inline | Hecho · datos, portada, empresas, SEO, legal, layout |
| T3 | S5 | inline | Hecho · `globals.css`, `styles.ts`, rename de tokens en `src/`, `opengraph-image` |
| T4 | S5 | inline | Hecho · contraste AA revisado en botones, badges, inputs y focus |
| T5 | S6 | inline | Hecho · gobernanza y documentación |

## Log

### L1 · Petición original

> Actúa en modo Fast & Furious a VELOCIDAD DE LA LUZ (ejecución directa y autónoma sin pedir
> confirmaciones intermedias; ejecuta `npm run typecheck`, `npm run lint`, tests unitarios con
> Vitest y `npm run build` al finalizar para verificar que todo compila al 100 %):
>
> Refactoriza el proyecto **`Formación&cia` (`https://formacionycia.com`)** para alinearlo al
> 100 % con la identidad visual y el ecosistema real de **`Web&cia` · `Design&cia` ·
> `Formación&cia`** en fase MVP (sin convenios firmados todavía con centros externos):
> gobernanza del repositorio y harness Fast & Furious, eliminación de todas las referencias a
> «la marca externa» sustituyéndolas por Web&cia y Design&cia, nueva paleta Web&cia (blanco, navy,
> naranja `#F97316`, cobalto `#2563EB`, sin verde ni crema), verificación de contraste WCAG 2.1 AA
> y despliegue con typecheck, lint, Vitest, build y push a `main`.

### L2 · Implementación

- Rename mecánico de tokens en `src/`: `jade-*` → `accent-*`, `sand-*` → `surface-*`,
  `honey-*` → `cobalt-*`; identificadores `badgeJade/badgeAmber/badgeSky` → `badgeAccent/badgeCobalt/badgeSlate`.
  El cuarto acento de ruta (`violet`) pasa a `ink` para no introducir un color fuera de paleta.
- Texto sobre superficies navy migrado a `slate-300`/`slate-400` (`#CBD5E1` / `#94A3B8`), que es
  el gris pizarra pedido para subtítulos en bloques oscuros.
- `PageHero` deja de heredar el color del eyebrow y usa `text-accent-300` explícito para evitar
  conflicto de clases entre `text-accent-700` y `text-accent-300`.
- Métricas inventadas del bloque de sinergia (34 alumnado / 12 convenios) se sustituyen por los
  dos estudios del ecosistema: los datos de comunidad siguen en `src/lib/data/comunidad.ts`.

### L3 · Evidencia

- RED: `npx vitest run tests/marca-contenido.test.ts tests/seo.test.ts` → 7 fallos antes del
  refactor; GREEN tras los cambios.
- Guardas nuevas: ninguna referencia a «la marca externa» en código o documentación y ausencia de los
  tokens `jade-`/`sand-`/`honey-` en `src/` y `tests/`.
