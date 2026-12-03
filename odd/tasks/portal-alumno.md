# Feature · Private student portal (/mi-campus)

Objective: real registration and login for Formación&cia, a private campus synced with Supabase and Webycia OS.
Branch: `main` · Delivery: work-unit commits · Test runner: `npm run test` (Vitest + Testing Library).

## Specs

- S1. Header `Unirme gratis a la comunidad` opens real registration with `nombre completo`, `email`, `contraseña`, `municipio` (Valdemorillo, Villanueva de la Cañada, El Escorial, Colmenarejo, Majadahonda, Madrid, Remoto), `perfil/nivel`, `áreas de interés` (IA Aplicada, Desarrollo con IA, Data Science, Ciberseguridad) and express RGPD consent.
- S2. Registration persists in Supabase `fyc_students` with a secure password hash and a signed HTTP-only session cookie, logs the student in automatically and notifies Webycia OS so the student appears immediately.
- S3. Header `Entrar` opens `/entrar`; after login the header shows the student name with direct access to `Mi Campus` and `Cerrar sesión`.
- S4. `/mi-campus` is protected and shows: Mi Perfil (edit municipality, bio/GitHub/LinkedIn, areas), Mis Cursos (routes/groups with progress bar), Mis Eventos (one-click registration from `/eventos` when logged in), Mis Candidaturas (applications sent from `/ofertas`) and Mis Diplomas (list plus printable verifiable certificates `FYC-2026-XXXX` issued by Webycia OS).
- S5. `supabase/schema.sql` declares students, enrollments, diplomas and the new `student_id` columns; RLS stays enabled and only the service role writes.
- S6. Unit tests cover registration, login, session handling, profile update, one-click event registration, application linkage and campus data.

## Tasks

- [x] T1. Schema + student types/store/session/validation. (inline · Risk: item 2 + 3)
- [x] T2. Auth API routes + Webycia OS notification + sync route. (inline · Risk: item 2 + 3)
- [x] T3. Register/login pages, campus page, printable diploma, header state. (inline)
- [x] T4. One-click event enrollment and application linkage. (inline)
- [x] T5. Tests + full gates + commit. (inline)

## Log

- L1. User request: connect `Unirme gratis a la comunidad` and `Entrar` to a real `/mi-campus` portal synced with Supabase and Webycia OS, including profile, courses, events, applications, diplomas, schema changes, tests, commit and push.
- L2. Decision: stateless HMAC-signed session cookie (`fyc_student_session`) with `session_version` revocation; scrypt password hashing with per-user salt.
- L3. Decision: persistence goes through `src/lib/student-store.ts` with a Supabase service-role path and an in-memory fallback so local dev and tests stay functional without credentials.
- L4. Evidence: `npm run typecheck`, `npm run lint`, `npm run test` (15 files, 181 tests) and `npm run build` green. Manual HTTP check: register 201 + HTTP-only cookie, `/mi-campus` 200 with session, 307 to `/lock` without session while the pre-launch firewall is on, one-click event and application both linked to the campus, duplicate email 409, logout expires the cookie.
