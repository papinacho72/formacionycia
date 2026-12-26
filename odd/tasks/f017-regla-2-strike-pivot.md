# F-017 · Regla 2-Strike Pivot

Objetivo: incorporar en `AGENTS.md` (≤ 8.600 bytes, sin borrar reglas previas) la **Regla
2-Strike Pivot** y documentar el ajuste en el registro de decisiones sin tocar código de negocio.

Rama: `main` · Entrega: commit de gobernanza y push limpio · Runner: `npm run verify`.

## Specs

- **S1 · Regla 2-Strike Pivot en `AGENTS.md`.** Si una implementación, test o auditoría `F-166`
  falla 2 veces consecutivas por la misma vía, cambiar de enfoque arquitectónico y probar una
  solución alternativa antes de insistir en el mismo parche o escalar. Mantener las reglas
  previas (#11, #12, #13, puerta de auditoría) y `AGENTS.md` estrictamente ≤ 8.600 bytes.
- **S2 · Registro.** `feature_list.json` añade F-017 con memoria Qué/Por qué/Dónde y este archivo
  deja la bitácora de la entrega.
- **S3 · Verificación.** Tests de contrato fijan la regla y el inventario F-001 a F-017;
  `npm run verify` pasa completo y la auditoría independiente emite `Audit: PASS`.

## Tasks

- [x] T1 · Añadir el test de contrato de la Regla 2-Strike Pivot y F-017 (RED).
- [x] T2 · Compactar `AGENTS.md` e incorporar la regla manteniendo todas las reglas previas (GREEN).
- [x] T3 · Documentar F-017 en `feature_list.json` y esta bitácora.
- [x] T4 · Ejecutar `npm run verify`, auditar el diff y publicar en `origin/main`.

## Log

### L1 · Petición original

> Incorpora en `AGENTS.md` de este repositorio (manteniendo estrictamente el tamaño total
> `≤ 8.600 bytes` y respetando todas las reglas existentes) la **Regla `2-Strike Pivot`**: si una
> implementación, test o auditoría `F-166` falla 2 veces consecutivas por la misma vía, debes
> cambiar de enfoque arquitectónico y probar una solución alternativa antes de insistir en el
> mismo parche o escalar. Documenta el ajuste en `feature_list.json` / `odd/tasks/` si existen,
> verifica `AGENTS.md ≤ 8.600 bytes` y el build/tests básicos, pasa `gentle-ai-verify ->
> Audit: PASS` y haz commit + push limpio a `origin/main`.

### L2 · Decisiones

- **Qué:** se incorpora la Regla 2-Strike Pivot como sección propia de `AGENTS.md`, se registra
  F-017 con memoria arquitectónica y se fijan tests de contrato para la regla y el inventario.
- **Por qué:** dos fallos consecutivos por la misma vía indican que el parche no ataca la causa;
  el pivote arquitectónico evita bucles y escalados prematuros. La compactación preserva las
  reglas previas dentro del techo estricto de 8.600 bytes.
- **Dónde:** `AGENTS.md`, `feature_list.json`, `odd/tasks/f017-regla-2-strike-pivot.md`,
  `tests/marca-contenido.test.ts`.

### L3 · Evidencia

- RED/GREEN: `npm run test -- tests/marca-contenido.test.ts` falla antes del cambio (regla y
  F-017 ausentes) y pasa tras actualizar `AGENTS.md` y `feature_list.json`.
- `wc -c AGENTS.md` ≤ 8.600 bytes; `npm run harness:check` valida techo, inventario y memoria.
- `npm run verify` (typecheck, lint, test, harness:check, build) sin cambios en `src/`.
