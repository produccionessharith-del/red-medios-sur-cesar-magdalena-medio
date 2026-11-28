# Corrección de acceso al panel administrador

La pantalla "Cuenta sin permisos" aparece cuando el usuario autenticado no tiene un perfil
con rol `admin` o `editor` en `public.profiles`.

## Pasos

1. Abre el proyecto correcto en Supabase.
2. En Authentication > Users, confirma que el usuario que inicia sesión tiene el UID:
   `d3c2f467-fba0-4741-b00a-81220e74505c`
3. Abre SQL Editor y ejecuta `supabase/promote_admin.sql`.
4. La consulta final debe mostrar `role = admin` y `OK: administrador`.
5. Cierra sesión en la aplicación y vuelve a ingresar. Si la sesión sigue abierta, recarga la página.

## Si sigue apareciendo "Cuenta sin permisos"

- Comprueba que Vercel usa el mismo proyecto Supabase donde ejecutaste el SQL
  (`NEXT_PUBLIC_SUPABASE_URL`).
- Comprueba que el UID de la cuenta con la que inicias sesión coincide exactamente con el UID
  promovido. El correo por sí solo no garantiza que sea la misma cuenta.
- Si el SQL falla indicando que el UID no existe, estás en otro proyecto Supabase o el usuario
  aún no fue creado en Authentication > Users.

El SQL solo cambia el rol de ese perfil; no crea usuarios de autenticación ni modifica contraseñas.
