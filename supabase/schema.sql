-- Formación&cia · Supabase schema (PostgreSQL)
-- Clean, production-ready schema for offers, events, applications,
-- event registrations, community threads/replies and B2B leads.
-- The public site falls back to the curated seed dataset in src/lib/data
-- when NEXT_PUBLIC_SUPABASE_URL is not configured.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Reference content
-- ---------------------------------------------------------------------------

create table if not exists public.ofertas (
  id text primary key,
  titulo text not null,
  empresa text not null,
  empresa_tipo text not null check (empresa_tipo in ('Centro formativo','Startup','Pyme local','Consultora','Industria')),
  municipio text not null,
  modalidad text not null check (modalidad in ('Presencial','Híbrido','Remoto')),
  tipo text not null check (tipo in ('Prácticas curriculares','Prácticas extracurriculares','Contrato formación','Junior')),
  area text not null check (area in ('Desarrollo Web & IA','Data Science','Ciberseguridad','Diseño Digital')),
  duracion text not null,
  jornada text not null,
  incorporacion text not null,
  compensacion text not null,
  descripcion text not null,
  responsabilidades text[] not null default '{}',
  requisitos text[] not null default '{}',
  extras text[] not null default '{}',
  publicada date not null,
  plazas integer not null default 1 check (plazas > 0),
  destacada boolean not null default false,
  activa boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.eventos (
  id text primary key,
  titulo text not null,
  tipo text not null check (tipo in ('Meetup','Taller','Hackathon','Charla','Feria')),
  fecha date not null,
  hora time not null,
  duracion text not null,
  formato text not null check (formato in ('Presencial','Online','Híbrido')),
  lugar text not null,
  municipio text not null,
  ponentes text[] not null default '{}',
  descripcion text not null,
  programa text[] not null default '{}',
  plazas integer not null check (plazas > 0),
  plazas_libres integer not null default 0 check (plazas_libres >= 0),
  nivel text not null,
  precio text not null default 'Gratis',
  destacado boolean not null default false,
  created_at timestamptz not null default now(),
  constraint plazas_coherentes check (plazas_libres <= plazas)
);

create table if not exists public.hilos (
  id uuid primary key default gen_random_uuid(),
  categoria_id text not null check (categoria_id in ('presentaciones','dudas-codigo-ia','portfolio-cv','proyectos-sierra')),
  titulo text not null check (char_length(titulo) between 8 and 120),
  autor text not null check (char_length(autor) between 2 and 60),
  contenido text not null check (char_length(contenido) between 20 and 2000),
  fijado boolean not null default false,
  vistas integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.respuestas (
  id uuid primary key default gen_random_uuid(),
  hilo_id uuid not null references public.hilos(id) on delete cascade,
  autor text not null check (char_length(autor) between 2 and 60),
  contenido text not null check (char_length(contenido) between 2 and 1500),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Inbound leads
-- ---------------------------------------------------------------------------

create table if not exists public.candidaturas (
  id uuid primary key default gen_random_uuid(),
  oferta_id text not null references public.ofertas(id) on delete restrict,
  nombre text not null check (char_length(nombre) between 2 and 80),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  telefono text,
  disponibilidad text not null,
  mensaje text not null check (char_length(mensaje) between 20 and 1200),
  estado text not null default 'nueva' check (estado in ('nueva','revisada','contactada','descartada')),
  created_at timestamptz not null default now()
);

create table if not exists public.inscripciones (
  id uuid primary key default gen_random_uuid(),
  evento_id text not null references public.eventos(id) on delete restrict,
  nombre text not null check (char_length(nombre) between 2 and 80),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  municipio text not null,
  estado text not null default 'confirmada' check (estado in ('confirmada','lista_espera','cancelada')),
  created_at timestamptz not null default now(),
  unique (evento_id, email)
);

create table if not exists public.contactos_empresa (
  id uuid primary key default gen_random_uuid(),
  empresa text not null,
  nombre text not null,
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  tipo text not null check (tipo in ('Centro formativo','Pyme','Ayuntamiento','Otro')),
  mensaje text not null check (char_length(mensaje) between 20 and 1500),
  estado text not null default 'nueva' check (estado in ('nueva','contactada','convenio','descartada')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists ofertas_publicadas_idx on public.ofertas (activa, publicada desc);
create index if not exists ofertas_filtros_idx on public.ofertas (municipio, modalidad, tipo, area);
create index if not exists eventos_fecha_idx on public.eventos (fecha);
create index if not exists hilos_categoria_idx on public.hilos (categoria_id, created_at desc);
create index if not exists respuestas_hilo_idx on public.respuestas (hilo_id, created_at);
create index if not exists candidaturas_oferta_idx on public.candidaturas (oferta_id, created_at desc);
create index if not exists inscripciones_evento_idx on public.inscripciones (evento_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Public read for published content; all writes go through the server API
-- using the service role key. Direct anonymous writes are denied.
-- ---------------------------------------------------------------------------

alter table public.ofertas enable row level security;
alter table public.eventos enable row level security;
alter table public.hilos enable row level security;
alter table public.respuestas enable row level security;
alter table public.candidaturas enable row level security;
alter table public.inscripciones enable row level security;
alter table public.contactos_empresa enable row level security;

drop policy if exists "ofertas lectura publica" on public.ofertas;
create policy "ofertas lectura publica" on public.ofertas
  for select using (activa = true);

drop policy if exists "eventos lectura publica" on public.eventos;
create policy "eventos lectura publica" on public.eventos
  for select using (true);

drop policy if exists "hilos lectura publica" on public.hilos;
create policy "hilos lectura publica" on public.hilos
  for select using (true);

drop policy if exists "respuestas lectura publica" on public.respuestas;
create policy "respuestas lectura publica" on public.respuestas
  for select using (true);

-- No insert/update/delete policies for candidaturas, inscripciones,
-- contactos_empresa, hilos or respuestas: only the service role (server)
-- can write. This keeps validation, rate limiting and moderation in one place.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.decrementar_plazas()
returns trigger
language plpgsql
security definer
as $$
begin
  update public.eventos
    set plazas_libres = greatest(plazas_libres - 1, 0)
    where id = new.evento_id and plazas_libres > 0;
  return new;
end;
$$;

drop trigger if exists inscripcion_descuenta_plaza on public.inscripciones;
create trigger inscripcion_descuenta_plaza
  after insert on public.inscripciones
  for each row
  when (new.estado = 'confirmada')
  execute function public.decrementar_plazas();
