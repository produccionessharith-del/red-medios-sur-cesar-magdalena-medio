# Red Regional de Medios — Sur del Cesar y Magdalena Medio

Portal regional construido con Next.js 15, Supabase y Vercel. Incluye un panel editorial para redactar, guardar, editar, publicar y retirar noticias.

## Requisitos
- Node.js 20 o superior
- Proyecto de Supabase
- Repositorio GitHub conectado a Vercel

## Variables de entorno
En Vercel → Project → Settings → Environment Variables configura:

```env
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA_ANON_O_PUBLISHABLE
```

Usa únicamente la clave pública anon/publishable. **Nunca** pongas `service_role` en variables `NEXT_PUBLIC_*`, en el navegador ni en GitHub.

## Configurar base de datos y permisos
1. Abre Supabase → SQL Editor.
2. Ejecuta el archivo completo `supabase/schema.sql`.
3. En Supabase → Authentication → Users, crea o invita la cuenta que será administradora.
4. Copia el UUID de esa cuenta y asígnale el rol de administrador en SQL Editor:

```sql
update public.profiles
set role = 'admin'
where id = 'UUID-DE-LA-CUENTA';
```

Si el usuario ya existía antes de instalar el trigger y no tiene perfil, créalo primero:

```sql
insert into public.profiles (id, full_name, role)
select id, coalesce(raw_user_meta_data->>'full_name', email), 'admin'
from auth.users
where email = 'CORREO-DEL-ADMIN'
on conflict (id) do update set role = 'admin';
```

Las cuentas nuevas quedan con rol `pending` y no pueden administrar contenido hasta que un administrador les asigne `editor` o `admin`. Mantén desactivado el registro público si solo quieres permitir cuentas invitadas.

## Publicar
1. Sube los cambios al repositorio GitHub conectado a Vercel.
2. Verifica que las dos variables de entorno estén configuradas en Production, Preview y Development según corresponda.
3. Vercel desplegará automáticamente el nuevo commit.
4. Ingresa a `https://TU-DOMINIO.vercel.app/admin`.
5. Redacta una noticia, completa titular, resumen, contenido y URL de fotografía opcional.
6. Selecciona “Guardar como borrador” o “Publicar ahora”. Las noticias publicadas aparecen en `/noticias` y tienen su propia página.

## Funciones actuales del panel
- Inicio de sesión con Supabase Auth.
- Validación de rol `admin` o `editor` antes de mostrar el panel.
- Crear, editar, publicar, despublicar y eliminar noticias.
- Categoría, municipio, imagen de portada, medio asociado y destacado.
- Contadores de noticias, publicadas, borradores y medios activos.
- Lectura del directorio de medios activos para atribuir publicaciones.

## Seguridad
- Las políticas RLS permiten escritura únicamente a usuarios con rol `admin` o `editor`.
- El público solo puede leer noticias con estado `published` y medios activos.
- Los perfiles nuevos quedan en estado `pending`; un administrador debe asignarles permisos.
- No compartas contraseñas, tokens ni claves privadas en el chat o en el repositorio.
