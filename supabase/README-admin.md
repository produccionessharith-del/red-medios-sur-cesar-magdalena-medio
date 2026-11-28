# Acceso al panel para todos los usuarios autenticados

La plataforma ya no exige roles `admin` o `editor`. Cualquier cuenta que inicie sesión
correctamente en Supabase Auth puede acceder al panel y realizar operaciones editoriales.

## Aplicar el cambio en Supabase

1. Abre el proyecto Supabase que utiliza la aplicación.
2. Ve a SQL Editor.
3. Ejecuta el archivo `supabase/all_authenticated_editors.sql`.
4. Publica este código actualizado en el repositorio conectado a Vercel y espera el despliegue.
5. Cierra sesión y vuelve a ingresar a `/admin`.

## Qué permite

- Crear, editar, publicar, despublicar y eliminar noticias.
- Consultar y administrar registros de medios asociados desde la base de datos.
- Gestionar registros de programas y transmisiones en sus tablas.
- Acceder sin asignar valores `admin`, `editor` o `pending` en los perfiles.

## Qué sigue siendo necesario

- Cada persona debe tener una cuenta válida en Supabase Auth y entrar con su correo y contraseña.
- Esto NO permite que visitantes anónimos editen el sitio.
- El panel web actual muestra gestión de noticias y consulta de medios; aunque las políticas
  habilitan CRUD para medios, programas y transmisiones, no se agregan pantallas nuevas
  para esas tablas en esta actualización.
- Todos los usuarios autenticados tendrán el mismo nivel de poder editorial, incluida la
  posibilidad de eliminar publicaciones. Invita únicamente a personas de confianza.

No compartas claves `service_role` ni contraseñas en el navegador, el repositorio o el chat.
