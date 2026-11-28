-- Acceso editorial para TODAS las cuentas autenticadas.
-- No se exige ni se consulta ningún rol (admin/editor/pending).
-- Ejecutar en Supabase > SQL Editor, en el mismo proyecto conectado a la web.
--
-- IMPORTANTE:
-- * Se mantiene obligatorio iniciar sesión en Supabase Auth.
-- * No se habilita acceso anónimo/público de escritura.
-- * Cualquier cuenta autenticada podrá crear, editar y eliminar noticias y medios,
--   y administrar programas y transmisiones en las tablas correspondientes.

begin;

-- La función conserva su nombre para reutilizar las políticas ya existentes,
-- pero ahora solo comprueba que exista una sesión autenticada.
create or replace function public.is_red_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null;
$$;

-- Noticias: lectura completa y CRUD para cualquier usuario autenticado.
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

-- Directorio de medios: CRUD para cualquier usuario autenticado.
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

-- Perfiles: cualquier cuenta autenticada puede consultarlos (por ejemplo,
-- para mostrar autoría). No se habilita modificar perfiles desde el navegador.
drop policy if exists "Staff can view profiles" on public.profiles;
create policy "Staff can view profiles" on public.profiles
for select to authenticated using (public.is_red_staff());

-- Programas: CRUD para cualquier usuario autenticado.
drop policy if exists "Authenticated can manage programs" on public.programs;
create policy "Authenticated can manage programs" on public.programs
for all to authenticated
using (public.is_red_staff())
with check (public.is_red_staff());

-- Transmisiones de radio y televisión: CRUD para cualquier usuario autenticado.
drop policy if exists "Authenticated can manage live streams" on public.live_streams;
create policy "Authenticated can manage live streams" on public.live_streams
for all to authenticated
using (public.is_red_staff())
with check (public.is_red_staff());

commit;

-- Comprobación rápida: esta función debe devolver true al ejecutar
-- con una sesión autenticada desde la aplicación (no desde el SQL Editor).
select 'Política aplicada: toda cuenta autenticada tiene acceso editorial' as resultado;
