# Portal Asociado — Empresas & Centros Asociados

Objective: add a second private role (`/portal-asociado`) for empresas y centros, fully separated from students (`/mi-campus`), with registration at `/empresas-alianzas` and Webycia OS notification.
Branch: main. Delivery: single feature branch commit. Runner: vitest (`npm run test`).

## Specs

- S1. Registration at `/empresas-alianzas`: razón social / nombre comercial, CIF/NIF, tipo de entidad (`Empresa acogedora / empleadora`, `Centro formativo / Academia`, `Empresa cliente FUNDAE`), municipio, persona de contacto, email, contraseña and modalidad de colaboración.
- S2. On registration the server notifies Webycia OS (Supabase row + optional webhook) for validation and alta in `Empresas & Convenios FUNDAE`; convenio starts `En validación`.
- S3. `/portal-asociado` is reachable from `/entrar` selecting role `Empresa / Centro Asociado`, uses its own signed cookie and never shares session with `/mi-campus`.
- S4. Ficha de Entidad Asociada: corporate data, sede/aulas and convenio status (`En validación`, `Asociado activo`).
- S5. Mis Ofertas: create and manage vacantes, which flow draft → review → published/closed; published ones appear in `/ofertas` and the associate sees candidates who applied.
- S6. Mis Alumnos en Prácticas & Cursos FUNDAE: seguimiento de alumnos en convenio and estado de formaciones bonificadas contratadas.

## Tasks

- T1 [inline] Password extraction + associate domain types/auth/session — S3. Done: `password.ts`, `associate-types.ts`, `associate-auth.ts`, `associate-session.ts`.
- T2 [inline] Associate store (Supabase + memory) and Webycia OS notification — S1, S2, S4, S5, S6. Done: `associate-store.ts`, `webycia-associate.ts`.
- T3 [inline] Validation and API routes (registro, login, logout, sesión, perfil, ofertas, sync) — S1-S6. Done under `src/app/api/asociados/*` + `src/app/api/sync/asociados`.
- T4 [inline] UI: Alta Asociada form, role selector in `/entrar`, portal dashboard and offer manager — S1, S3-S6. Done.
- T5 [inline] `/ofertas` merge + candidaturas acceptance — S5. Done in `data/queries.ts` and `EmpresaTipo`.
- T6 [inline] Tests, docs, quality gates, commit and push. Done: `tests/asociados.test.ts` (16), `tests/asociados-ui.test.tsx` (5); 202 tests green.

## Log

L1: "Crea el circuito propio para el segundo rol de la plataforma: Empresas & Centros Asociados (/portal-asociado), diferenciado completamente de los Participantes/Alumnos (/mi-campus): registro/solicitud de alta como asociado en /empresas-alianzas, área privada con ficha, ofertas y candidatos, alumnos en prácticas y cursos FUNDAE; ejecuta typecheck, lint, tests, build, commit y push a origin main."

L2: Security decision — separate cookie `fyc_associate_session` and a purpose tag `associate` inside the HMAC payload. A student token fails `verifyAssociateSessionToken` and vice versa; covered by tests. Same `FORMATION_SESSION_SECRET` is reused for key management only.

L3: Publishing decision — vacantes flow `draft → review → published → closed`; `published` requires `convenioStatus === "active"`. Published offers are merged into `getOfertas()` with `empresaTipo: "Entidad asociada"` and their ids added to `getOfertaIds()`, so the existing `/api/candidaturas` accepts them and candidates show up in the portal.

L4: Evidence — `npm run verify` green: typecheck, lint, 202 tests / 17 files, Next build includes `/portal-asociado` and `/api/asociados/*`.
