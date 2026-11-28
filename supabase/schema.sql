-- Esquema inicial de la Red de Medios.
-- Ejecutar en Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'editor' check (role in ('admin','editor')),
  media_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.media_outlets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  media_type text not null check (media_type in ('television','radio','press','digital')),
  description text,
  logo_url text,
  website_url text,
  live_url text,
  municipality text,
  department text default 'Colombia',
  contact_email text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_media_id_fkey'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_media_id_fkey
      FOREIGN KEY (media_id)
      REFERENCES public.media_outlets(id)
      ON DELETE SET NULL;
  END IF;
END $$;

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  media_id uuid references public.media_outlets(id) on delete set null,
  author_id uuid references public.profiles(id) on delete set null,
  title text not null,
  slug text unique not null,
  excerpt text,
  body text,
  cover_image_url text,
  category text,
  municipality text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  is_featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  media_id uuid references public.media_outlets(id) on delete set null,
  title text not null,
  description text,
  thumbnail_url text,
  video_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.live_streams (
  id uuid primary key default gen_random_uuid(),
  media_id uuid references public.media_outlets(id) on delete cascade,
  title text not null,
  stream_type text not null check (stream_type in ('television','radio')),
  stream_url text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.media_outlets enable row level security;
alter table public.articles enable row level security;
alter table public.programs enable row level security;
alter table public.live_streams enable row level security;

-- Lectura pública de medios activos y contenido publicado.
create policy "Public can view active media" on public.media_outlets
for select using (is_active = true);

create policy "Public can view published articles" on public.articles
for select using (status = 'published');

create policy "Public can view programs" on public.programs
for select using (true);

create policy "Public can view active streams" on public.live_streams
for select using (is_active = true);

-- Los cambios administrativos se habilitarán mediante políticas por rol
-- después de crear y verificar la cuenta administradora. No habilitar
-- escrituras públicas en estas tablas.

-- ============================================================
-- PANEL EDITORIAL: perfiles, permisos y publicación de noticias
-- Ejecutar en Supabase SQL Editor después del esquema inicial.
-- ============================================================

-- Función segura para comprobar roles sin provocar recursión de RLS.
create or replace function public.is_red_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'editor')
  );
$$;


-- Las cuentas nuevas quedan pendientes; nunca reciben permisos editoriales automáticamente.
alter table public.profiles alter column role set default 'pending';
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('admin','editor','pending'));

-- Crear un perfil al crear una cuenta en Supabase Auth.
create or replace function public.handle_new_red_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), 'pending')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_red on auth.users;
create trigger on_auth_user_created_red
after insert on auth.users
for each row execute procedure public.handle_new_red_user();

-- Los usuarios autenticados solo pueden consultar su propio perfil.
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
for select to authenticated using (id = auth.uid());

-- El equipo editorial puede consultar todos los contenidos y administrar noticias.
drop policy if exists "Staff can view all articles" on public.articles;
create policy "Staff can view all articles" on public.articles
for select to authenticated using (public.is_red_staff());

drop policy if exists "Staff can insert articles" on public.articles;
create policy "Staff can insert articles" on public.articles
for insert to authenticated with check (public.is_red_staff());

drop policy if exists "Staff can update articles" on public.articles;
create policy "Staff can update articles" on public.articles
for update to authenticated using (public.is_red_staff()) with check (public.is_red_staff());

drop policy if exists "Staff can delete articles" on public.articles;
create policy "Staff can delete articles" on public.articles
for delete to authenticated using (public.is_red_staff());

-- El equipo editorial puede consultar el directorio completo; solo staff lo modifica.
drop policy if exists "Staff can view all media" on public.media_outlets;
create policy "Staff can view all media" on public.media_outlets
for select to authenticated using (public.is_red_staff());

drop policy if exists "Staff can insert media" on public.media_outlets;
create policy "Staff can insert media" on public.media_outlets
for insert to authenticated with check (public.is_red_staff());

drop policy if exists "Staff can update media" on public.media_outlets;
create policy "Staff can update media" on public.media_outlets
for update to authenticated using (public.is_red_staff()) with check (public.is_red_staff());

drop policy if exists "Staff can delete media" on public.media_outlets;
create policy "Staff can delete media" on public.media_outlets
for delete to authenticated using (public.is_red_staff());

-- Los editores y administradores pueden consultar los perfiles para atribuir noticias.
drop policy if exists "Staff can view profiles" on public.profiles;
create policy "Staff can view profiles" on public.profiles
for select to authenticated using (public.is_red_staff());
