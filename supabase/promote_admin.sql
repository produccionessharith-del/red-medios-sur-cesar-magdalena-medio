-- Promover a administrador un usuario existente de Supabase Auth.
-- UID solicitado: d3c2f467-fba0-4741-b00a-81220e74505c
-- Ejecutar desde Supabase > SQL Editor con permisos administrativos.
-- Si el UID no existe en auth.users, el bloque aborta con un error claro.

begin;

do $$
begin
  if not exists (
    select 1
    from auth.users
    where id = 'd3c2f467-fba0-4741-b00a-81220e74505c'::uuid
  ) then
    raise exception 'No existe el usuario % en auth.users',
      'd3c2f467-fba0-4741-b00a-81220e74505c';
  end if;

  insert into public.profiles (id, full_name, role)
  select
    id,
    coalesce(raw_user_meta_data->>'full_name', ''),
    'admin'
  from auth.users
  where id = 'd3c2f467-fba0-4741-b00a-81220e74505c'::uuid
  on conflict (id)
  do update set role = excluded.role;
end
$$;

-- Verificación: debe devolver una fila con role = 'admin'.
select id, full_name, role
from public.profiles
where id = 'd3c2f467-fba0-4741-b00a-81220e74505c'::uuid;

commit;
