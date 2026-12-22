# F-016 · Regla Fast & Furious #13: Flujo Orgánico (ODD) y Memoria Arquitectónica

Objetivo: grabar a fuego en `AGENTS.md` (≤ 8.600 bytes, sin borrar reglas previas) la Regla
Fast & Furious #13 (ODD y memoria persistente de decisiones arquitectónicas), registrar la
memoria Qué/Por qué/Dónde en `feature_list.json` y hacer el backfill histórico verificable desde
`git log` y la documentación existente, sin tocar código de negocio.

Rama: `main` · Entrega: commit de gobernanza y push limpio · Runner: `npm run test`,
`npm run harness:check`.

## Specs

- **S1 · Regla #13 en `AGENTS.md`.** Mantener las reglas previas (#11 módulos ≤ 250 líneas y #12
  contexto/determinismo/evidencia) y añadir:
  - Flujo Orgánico (ODD): si en verificación cruzada `F-166` o prueba visual surge un ajuste de
    alcance, cerrar limpia la entrega validada y encadenar micro-entrega `F-xxx+1` sobre el
    estado real, sin bucles sobre la misma spec.
  - Memoria arquitectónica obligatoria: ninguna feature/cambio `F-xxx` se cierra sin documentar
    (a) **Qué** se construyó, (b) **Por qué** se tomó la decisión arquitectónica y
    (c) **Dónde** (archivos clave afectados) en `feature_list.json` y/o `odd/tasks/fxxx-*.md`.
  - Backfill histórico cruzando `git log` y documentación real, sin inventar datos.
  - `AGENTS.md` estrictamente ≤ 8.600 bytes.
- **S2 · Registro y backfill.** `feature_list.json` documenta `memory.what`, `memory.why` y
  `memory.where` para F-001 a F-016; `odd/tasks/backfill-historico.md` reconstruye F-001 a F-015
  con commits reales; este archivo documenta F-016.
- **S3 · Verificación.** `scripts/harness-check.mjs` fija el techo en 8.600 bytes y exige
  memoria arquitectónica en cada feature; tests actualizados sin tocar código de negocio.

## Tasks

- [x] T1 · Compactar `AGENTS.md` conservando reglas previas e incorporar #13 (S1).
- [x] T2 · Añadir memoria Qué/Por qué/Dónde a F-001..F-016 y crear backfill histórico (S2).
- [x] T3 · Restaurar techo 8.600 en harness/tests y verificar memoria en harness (S3).
- [x] T4 · Ejecutar `npm run typecheck`, `npm run lint`, `npm run test`, `npm run harness:check`
  y `npm run build`; commit y push (S1-S3).

## Log

### L1 · Petición original

> Actúa como Arquitecto Principal y CTO de Grupo ICW y actualiza únicamente `AGENTS.md` (manteniendo estrictamente `AGENTS.md ≤ 8.600 bytes`), el registro de features/decisiones del proyecto (`feature_list.json` / `odd/tasks/` / `ROADMAP.md`) y los scripts de verificación si existen, grabando a fuego sin borrar reglas previas la **Regla Fast & Furious #13: Flujo Orgánico (ODD) & Memoria Persistente de Decisiones Arquitectónicas ("El Qué, el Por Qué y el Dónde")**:
>
> 1. Flujo Orgánico (ODD): Si durante la verificación cruzada `F-166` o prueba visual surge un ajuste de alcance, cierra limpia la entrega validada y encadena una micro-entrega `F-xxx+1` sobre el estado real en lugar de entrar en bucles sobre la misma spec.
> 2. Memoria Arquitectónica Obligatoria en Cada Entrega: Ninguna feature o cambio (`F-xxx`) puede darse por cerrado si no actualiza el registro del proyecto (`feature_list.json` y/o `odd/tasks/fxxx-*.md`) documentando explícitamente: (a) Qué se construyó, (b) Por qué se tomó esa decisión arquitectónica y (c) Archivos clave afectados.
> 3. Backfill Histórico del Proyecto: Cruza el historial real de `git log` y la documentación existente de este repositorio para dejar documentadas las decisiones clave de las entregas ya implementadas en este proyecto (sin inventar datos).
>
> No modifiques código de negocio de la aplicación; verifica que `AGENTS.md` cumple `≤ 8.600 bytes` (y `npm run harness:check` si aplica) y haz commit + push limpio.

### L2 · Decisiones

- **Qué:** se consolidan en `AGENTS.md` las reglas #11, #12 y #13 bajo el techo estricto de
  8.600 bytes; se registra la memoria arquitectónica de F-001 a F-016 en `feature_list.json` y
  se añade `odd/tasks/backfill-historico.md`; el harness verifica techo y memoria.
- **Por qué:** el árbol de trabajo tenía #11/#12 sin commitear y el límite relajado a 9.300
  bytes; la petición exige 8.600 estrictos y memoria de decisiones para evitar bucles de spec y
  pérdida de contexto. El backfill se apoya solo en commits y documentos reales.
- **Dónde:** `AGENTS.md`, `README.md`, `feature_list.json`, `odd/tasks/backfill-historico.md`,
  `odd/tasks/f016-regla-13-odd-memoria.md`, `scripts/harness-check.mjs`,
  `tests/harness-check.test.ts`, `tests/marca-contenido.test.ts`.

### L3 · Evidencia

- RED/GREEN: tests de `marca-contenido` y `harness-check` actualizados para techo 8.600, lista
  F-001..F-016, `memory.what/why/where` y regla #13; ejecutados antes y después del cambio.
- `npm run harness:check`: techo `AGENTS.md` ≤ 8.600 bytes, inventario con memoria y escaneo de
  secretos/URLs.
- `npm run verify` (typecheck, lint, test, harness:check, build) sin tocar `src/`.
