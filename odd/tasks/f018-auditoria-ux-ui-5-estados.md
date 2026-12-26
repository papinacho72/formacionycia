# F-018 · Regla Auditoría UX/UI de 5 Estados (Design&cia Standard)

Objetivo: incorporar en `AGENTS.md` (≤ 8.600 bytes, sin borrar reglas previas) la Regla
Auditoría UX/UI de 5 Estados (Design&cia Standard) y documentar el ajuste sin tocar código de negocio.

Rama: `main` · Entrega: commit de gobernanza y push limpio · Runner: `npm run verify`.

## Specs

- **S1 · Regla Auditoría UX/UI de 5 Estados en `AGENTS.md`.** Toda nueva pantalla o flujo
  interactivo debe verificar sus 5 estados: **1. Inicial**, **2. En uso**, **3. Vacío con CTA**,
  **4. Carga/Skeleton** y **5. Error humano con Reintentar**. Mantener las reglas previas y
  `AGENTS.md` estrictamente ≤ 8.600 bytes.
- **S2 · Registro.** `feature_list.json` añade F-018 con memoria Qué/Por qué/Dónde y este archivo
  deja la bitácora de la entrega.
- **S3 · Verificación.** Tests de contrato fijan la regla y el inventario F-001 a F-018;
  `npm run verify` pasa completo y la auditoría independiente emite `Audit: PASS`.

## Tasks

- [x] T1 · Añadir el test de contrato de la Regla Auditoría UX/UI de 5 Estados y F-018 (RED).
- [x] T2 · Compactar `AGENTS.md` e incorporar la regla manteniendo todas las reglas previas (GREEN).
- [x] T3 · Documentar F-018 en `feature_list.json` y esta bitácora.
- [x] T4 · Ejecutar `npm run verify`, auditar el diff y publicar en `origin/main`.

## Log

### L1 · Petición original

> Incorpora en `AGENTS.md` de este repositorio (manteniendo estrictamente el tamaño total
> `≤ 8.600 bytes` y respetando todas las reglas existentes) la **Regla `Auditoría UX/UI de 5
> Estados` (`Design&cia` Standard)**: toda nueva pantalla o flujo interactivo debe verificar sus
> 5 estados (**1. Inicial**, **2. En uso**, **3. Vacío con CTA**, **4. Carga/Skeleton** y **5.
> Error humano con Reintentar**). Documenta el ajuste en `feature_list.json` / `odd/tasks/` si
> existen en este repo, verifica `AGENTS.md ≤ 8.600 bytes` y el build/tests básicos, pasa
> `gentle-ai-verify -> Audit: PASS` y haz commit + push limpio a `origin/main`.

### L2 · Decisiones

- **Qué:** se incorpora la Regla Auditoría UX/UI de 5 Estados (Design&cia Standard) como sección
  propia de `AGENTS.md`, se registra F-018 con memoria arquitectónica y se fijan tests de
  contrato para la regla y el inventario.
- **Por qué:** los cinco estados son la checklist mínima de UX/UI para detectar pantallas sin
  carga, vacíos sin CTA o errores sin salida humana; la compactación preserva las reglas previas
  dentro del techo estricto de 8.600 bytes.
- **Dónde:** `AGENTS.md`, `feature_list.json`, `odd/tasks/f018-auditoria-ux-ui-5-estados.md`,
  `tests/marca-contenido.test.ts`.

### L3 · Evidencia

- RED/GREEN: `npm run test -- tests/marca-contenido.test.ts` falla antes del cambio (regla y
  F-018 ausentes) y pasa tras actualizar `AGENTS.md` y `feature_list.json`.
- `wc -c AGENTS.md` ≤ 8.600 bytes; `npm run harness:check` valida techo, inventario y memoria.
- `npm run verify` (typecheck, lint, test, harness:check, build) sin cambios en `src/`.
