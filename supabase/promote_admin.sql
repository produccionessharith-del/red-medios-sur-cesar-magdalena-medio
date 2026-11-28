-- Asignar rol admin al usuario indicado.
-- Ejecutar en el SQL Editor del MISMO proyecto Supabase que usa la aplicación.
-- El usuario debe existir en Authentication > Users.

begin;

do $$
declare
  target_uid uuid := 'd3c2f467-fba0-4741-b00a-81220e74505c';
  target_name text;
begin
  select coalesce(raw_user_meta_data->>'full_name', email, '')
    into target_name
  from auth.users
  where id = target_uid;

  if not found then
    raise exception 'El UID % no existe en auth.users de este proyecto Supabase.', target_uid;
  end if;

  insert into public.profiles (id, full_name, role)
  values (target_uid, target_name, 'admin')
  on conflict (id) do update
    set role = 'admin';
end
$$;

-- Comprobación: debe aparecer exactamente una fila y role = admin.
select
  u.id as auth_uid,
  u.email,
  p.id as profile_uid,
  p.role,
  case
    when p.role = 'admin' then 'OK: administrador'
    when p.id is null then 'ERROR: falta el perfil'
    else 'ERROR: el perfil existe pero el rol no es admin'
  end as resultado
from auth.users u
left join public.profiles p on p.id = u.id
where u.id = 'd3c2f467-fba0-4741-b00a-81220e74505c'::uuid;

commit;
