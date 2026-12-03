-- Formación&cia · Supabase schema (PostgreSQL)
-- Dynamic content source for Webycia OS.
--
-- The public site reads from the `fyc_*` tables and falls back to the curated
-- seed dataset in src/lib/data when Supabase is not configured or a table is
-- empty. Every write goes through the server API or the authenticated
-- `/api/sync/*` endpoints using the service role key.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Remote settings (pre-launch firewall, feature flags)
-- ---------------------------------------------------------------------------

create table if not exists public.fyc_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

insert into public.fyc_settings (key, value)
values ('site_lock_enabled', 'true')
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- Reference content
-- ---------------------------------------------------------------------------

create table if not exists public.fyc_offers (
  id text primary key,
  title text not null,
  company text not null,
  company_type text not null default 'Empresa',
  municipality text not null default '',
  mode text not null default 'Presencial',
  type text not null default 'Junior',
  area text not null default 'Desarrollo Web & IA',
  duration text not null default '',
  schedule text not null default '',
  start_date text not null default '',
  compensation text not null default '',
  description text not null default '',
  responsibilities text[] not null default '{}',
  requirements text[] not null default '{}',
  extras text[] not null default '{}',
  published_at date not null default current_date,
  seats integer not null default 1 check (seats > 0),
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fyc_events (
  id text primary key,
  title text not null,
  type text not null default 'Meetup',
  event_date date not null default current_date,
  event_time time not null default '18:00',
  duration text not null default '',
  format text not null default 'Presencial',
  venue text not null default '',
  municipality text not null default '',
  speakers text[] not null default '{}',
  description text not null default '',
  agenda text[] not null default '{}',
  seats integer not null default 1 check (seats > 0),
  seats_available integer not null default 0 check (seats_available >= 0),
  level text not null default 'Todos los niveles',
  price text not null default 'Gratis',
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fyc_event_seats_coherent check (seats_available <= seats)
);

create table if not exists public.fyc_routes (
  slug text primary key,
  title text not null,
  area text not null default 'Desarrollo Web & IA',
  summary text not null default '',
  description text not null default '',
  level text not null default 'Desde cero',
  duration text not null default '',
  hours integer not null default 0 check (hours >= 0),
  key_tools text[] not null default '{}',
  outcomes text[] not null default '{}',
  final_project text not null default '',
  requirements text not null default '',
  accent text not null default 'accent',
  modules jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fyc_forum_threads (
  id text primary key,
  category_id text not null,
  title text not null,
  author text not null,
  role text not null default 'Miembro',
  content text not null,
  views integer not null default 0,
  pinned boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fyc_forum_replies (
  id uuid primary key default gen_random_uuid(),
  thread_id text not null references public.fyc_forum_threads(id) on delete cascade,
  author text not null,
  role text not null default 'Miembro',
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.fyc_alliances (
  id text primary key,
  name text not null,
  type text not null,
  municipality text not null default '',
  contribution text not null default '',
  active boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Inbound leads and applications
-- ---------------------------------------------------------------------------

create table if not exists public.fyc_leads_alliances (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  contact_name text not null,
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  organization_type text not null,
  message text not null,
  status text not null default 'new'
    check (status in ('new','contacted','agreement','discarded')),
  created_at timestamptz not null default now()
);

create table if not exists public.fyc_applications (
  id uuid primary key default gen_random_uuid(),
  offer_id text not null,
  name text not null,
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  phone text,
  availability text not null default '',
  message text not null,
  status text not null default 'new'
    check (status in ('new','reviewed','contacted','discarded')),
  created_at timestamptz not null default now()
);

create table if not exists public.fyc_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id text not null,
  name text not null,
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  municipality text not null default '',
  status text not null default 'confirmed'
    check (status in ('confirmed','waitlist','cancelled')),
  created_at timestamptz not null default now(),
  unique (event_id, email)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists fyc_offers_active_idx on public.fyc_offers (active, published_at desc);
create index if not exists fyc_offers_filters_idx on public.fyc_offers (municipality, mode, type, area);
create index if not exists fyc_events_date_idx on public.fyc_events (published, event_date);
create index if not exists fyc_routes_published_idx on public.fyc_routes (published);
create index if not exists fyc_threads_category_idx on public.fyc_forum_threads (published, category_id, created_at desc);
create index if not exists fyc_replies_thread_idx on public.fyc_forum_replies (thread_id, created_at);
create index if not exists fyc_alliances_order_idx on public.fyc_alliances (active, sort_order);
create index if not exists fyc_leads_status_idx on public.fyc_leads_alliances (status, created_at desc);
create index if not exists fyc_applications_offer_idx on public.fyc_applications (offer_id, created_at desc);
create index if not exists fyc_registrations_event_idx on public.fyc_registrations (event_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Public reads for published content; every write goes through the server
-- with the service role key. Direct anonymous writes are denied.
-- ---------------------------------------------------------------------------

alter table public.fyc_settings enable row level security;
alter table public.fyc_offers enable row level security;
alter table public.fyc_events enable row level security;
alter table public.fyc_routes enable row level security;
alter table public.fyc_forum_threads enable row level security;
alter table public.fyc_forum_replies enable row level security;
alter table public.fyc_alliances enable row level security;
alter table public.fyc_leads_alliances enable row level security;
alter table public.fyc_applications enable row level security;
alter table public.fyc_registrations enable row level security;

drop policy if exists "fyc_settings lock flag read" on public.fyc_settings;
create policy "fyc_settings lock flag read" on public.fyc_settings
  for select using (key = 'site_lock_enabled');

drop policy if exists "fyc_offers public read" on public.fyc_offers;
create policy "fyc_offers public read" on public.fyc_offers
  for select using (active = true);

drop policy if exists "fyc_events public read" on public.fyc_events;
create policy "fyc_events public read" on public.fyc_events
  for select using (published = true);

drop policy if exists "fyc_routes public read" on public.fyc_routes;
create policy "fyc_routes public read" on public.fyc_routes
  for select using (published = true);

drop policy if exists "fyc_threads public read" on public.fyc_forum_threads;
create policy "fyc_threads public read" on public.fyc_forum_threads
  for select using (published = true);

drop policy if exists "fyc_replies public read" on public.fyc_forum_replies;
create policy "fyc_replies public read" on public.fyc_forum_replies
  for select using (
    exists (
      select 1 from public.fyc_forum_threads thread
      where thread.id = fyc_forum_replies.thread_id
        and thread.published = true
    )
  );

drop policy if exists "fyc_alliances public read" on public.fyc_alliances;
create policy "fyc_alliances public read" on public.fyc_alliances
  for select using (active = true);

-- No insert/update/delete policies: only the service role (server) can write.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.fyc_decrement_event_seats()
returns trigger
language plpgsql
security definer
as $$
begin
  update public.fyc_events
    set seats_available = greatest(seats_available - 1, 0),
        updated_at = now()
    where id = new.event_id
      and seats_available > 0;
  return new;
end;
$$;

drop trigger if exists fyc_registration_decrements_seats on public.fyc_registrations;
create trigger fyc_registration_decrements_seats
  after insert on public.fyc_registrations
  for each row
  when (new.status = 'confirmed')
  execute function public.fyc_decrement_event_seats();

-- ---------------------------------------------------------------------------
-- Student portal (Mi Campus)
-- Accounts are created only by the server API: scrypt password hash, signed
-- HTTP-only session cookie and RGPD consent timestamp. Webycia OS provisions
-- enrollments and diplomas through `/api/sync/students`.
-- ---------------------------------------------------------------------------

create table if not exists public.fyc_students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  password_hash text not null,
  municipality text not null default '',
  profile text not null default 'Estudiante',
  level text not null default 'Desde cero',
  areas text[] not null default '{}',
  bio text not null default '',
  github text not null default '',
  linkedin text not null default '',
  rgpd_accepted_at timestamptz not null default now(),
  rgpd_version text not null default '2026-01',
  status text not null default 'active'
    check (status in ('active','suspended','deleted')),
  session_version integer not null default 1 check (session_version > 0),
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists fyc_students_email_lower_idx
  on public.fyc_students (lower(email));

create table if not exists public.fyc_student_courses (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.fyc_students(id) on delete cascade,
  route_slug text not null,
  group_name text not null default '',
  progress integer not null default 0 check (progress between 0 and 100),
  status text not null default 'active'
    check (status in ('active','completed','paused')),
  enrolled_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, route_slug, group_name)
);

create table if not exists public.fyc_diplomas (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  student_id uuid not null references public.fyc_students(id) on delete cascade,
  title text not null,
  route_slug text not null default '',
  hours integer not null default 0 check (hours >= 0),
  level text not null default '',
  issued_by text not null default 'Webycia OS',
  issued_at date not null default current_date,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint fyc_diploma_code_format check (code ~ '^FYC-[0-9]{4}-[A-Z0-9]{4}$')
);

create table if not exists public.fyc_student_sync_log (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.fyc_students(id) on delete cascade,
  event text not null,
  delivered boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.fyc_registrations
  add column if not exists student_id uuid references public.fyc_students(id) on delete set null;

alter table public.fyc_applications
  add column if not exists student_id uuid references public.fyc_students(id) on delete set null;

create index if not exists fyc_students_status_idx on public.fyc_students (status, created_at desc);
create index if not exists fyc_student_courses_student_idx on public.fyc_student_courses (student_id, enrolled_at desc);
create index if not exists fyc_diplomas_student_idx on public.fyc_diplomas (student_id, issued_at desc);
create index if not exists fyc_student_sync_log_student_idx on public.fyc_student_sync_log (student_id, created_at desc);
create index if not exists fyc_registrations_student_idx on public.fyc_registrations (student_id, created_at desc);
create index if not exists fyc_applications_student_idx on public.fyc_applications (student_id, created_at desc);

alter table public.fyc_students enable row level security;
alter table public.fyc_student_courses enable row level security;
alter table public.fyc_diplomas enable row level security;
alter table public.fyc_student_sync_log enable row level security;

-- No policies on purpose: students, enrollments and diplomas are read and
-- written only by the server with the service role key. Anonymous access is
-- denied, so password hashes never reach the browser or a public API.

-- ---------------------------------------------------------------------------
-- Associate portal (Empresas & Centros Asociados)
-- Second private role. Created only by the server API: scrypt password hash,
-- signed HTTP-only cookie with purpose tag `associate`. Webycia OS validates
-- the convenio and provisions offers, trainees and FUNDAE trainings through
-- `/api/sync/asociados`.
-- ---------------------------------------------------------------------------

create table if not exists public.fyc_associates (
  id uuid primary key default gen_random_uuid(),
  razon_social text not null,
  nombre_comercial text not null default '',
  cif text not null,
  tipo_entidad text not null default 'Empresa acogedora / empleadora',
  municipality text not null default '',
  contact_name text not null default '',
  email text not null,
  phone text not null default '',
  password_hash text not null,
  modalidades text[] not null default '{}',
  sede text not null default '',
  aulas integer not null default 0 check (aulas >= 0),
  convenio_status text not null default 'pending'
    check (convenio_status in ('pending','active','suspended')),
  status text not null default 'active'
    check (status in ('active','suspended','deleted')),
  session_version integer not null default 1 check (session_version > 0),
  last_login_at timestamptz,
  rgpd_accepted_at timestamptz not null default now(),
  rgpd_version text not null default '2026-01',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists fyc_associates_email_lower_idx
  on public.fyc_associates (lower(email));

create table if not exists public.fyc_associate_offers (
  id text primary key default ('aso-' || gen_random_uuid()::text),
  associate_id uuid not null references public.fyc_associates(id) on delete cascade,
  company_name text not null default '',
  company_type text not null default 'Entidad asociada',
  title text not null,
  municipality text not null default '',
  mode text not null default '',
  type text not null default '',
  area text not null default '',
  duration text not null default '',
  schedule text not null default '',
  start_date text not null default '',
  compensation text not null default '',
  description text not null default '',
  responsibilities text[] not null default '{}',
  requirements text[] not null default '{}',
  seats integer not null default 1 check (seats between 1 and 20),
  status text not null default 'draft'
    check (status in ('draft','review','published','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fyc_associate_trainees (
  id text primary key default ('tra-' || gen_random_uuid()::text),
  associate_id uuid not null references public.fyc_associates(id) on delete cascade,
  student_name text not null,
  student_email text not null default '',
  program text not null default 'Convenio de prácticas',
  route_slug text not null default '',
  group_name text not null default '',
  hours integer not null default 0 check (hours >= 0),
  progress integer not null default 0 check (progress between 0 and 100),
  status text not null default 'active'
    check (status in ('active','completed','paused')),
  start_date date,
  end_date date,
  tutor text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fyc_associate_trainings (
  id text primary key default ('for-' || gen_random_uuid()::text),
  associate_id uuid not null references public.fyc_associates(id) on delete cascade,
  title text not null,
  group_name text not null default '',
  hours integer not null default 0 check (hours >= 0),
  participants integer not null default 0 check (participants >= 0),
  bonified boolean not null default false,
  status text not null default 'planned'
    check (status in ('planned','in_progress','completed')),
  start_date date,
  end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fyc_associate_sync_log (
  id uuid primary key default gen_random_uuid(),
  associate_id uuid references public.fyc_associates(id) on delete cascade,
  event text not null,
  delivered boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists fyc_associates_convenio_idx
  on public.fyc_associates (convenio_status, created_at desc);
create index if not exists fyc_associate_offers_associate_idx
  on public.fyc_associate_offers (associate_id, updated_at desc);
create index if not exists fyc_associate_offers_published_idx
  on public.fyc_associate_offers (status, updated_at desc);
create index if not exists fyc_associate_trainees_associate_idx
  on public.fyc_associate_trainees (associate_id, start_date desc);
create index if not exists fyc_associate_trainings_associate_idx
  on public.fyc_associate_trainings (associate_id, start_date desc);
create index if not exists fyc_associate_sync_log_associate_idx
  on public.fyc_associate_sync_log (associate_id, created_at desc);

alter table public.fyc_associates enable row level security;
alter table public.fyc_associate_offers enable row level security;
alter table public.fyc_associate_trainees enable row level security;
alter table public.fyc_associate_trainings enable row level security;
alter table public.fyc_associate_sync_log enable row level security;

-- No policies on purpose: every associate row is server-only. The browser
-- never reads password hashes, candidate data or FUNDAE records directly.
