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
NEXT_PUBLIC_SITE_URL=https://TU-DOMINIO.com
```

Usa únicamente la clave pública anon/publishable. **Nunca** pongas `service_role` en variables `NEXT_PUBLIC_*`, en el navegador ni en GitHub.

## Configurar base de datos y acceso editorial
1. Abre Supabase → SQL Editor.
2. Ejecuta `supabase/schema.sql` para crear las tablas iniciales.
3. Ejecuta `supabase/all_authenticated_editors.sql` para permitir que cualquier cuenta autenticada gestione el contenido.
4. Crea/invita las cuentas del equipo desde Supabase → Authentication → Users.

No es necesario asignar roles `admin` o `editor`. Toda cuenta que inicie sesión correctamente tendrá acceso editorial. El registro público no se habilita automáticamente: las cuentas se crean o invitan desde Supabase.

## Publicar
1. Sube los cambios al repositorio GitHub conectado a Vercel.
2. Verifica que las dos variables de entorno estén configuradas en Production, Preview y Development según corresponda.
3. Vercel desplegará automáticamente el nuevo commit.
4. Ingresa a `https://TU-DOMINIO.vercel.app/admin`.
5. Redacta una noticia, completa titular, resumen, contenido y URL de fotografía opcional.
6. Selecciona “Guardar como borrador” o “Publicar ahora”. Las noticias publicadas aparecen en `/noticias` y tienen su propia página.

## Funciones actuales del panel
- Inicio de sesión con Supabase Auth.
- Acceso al panel para cualquier usuario autenticado, sin exigir roles.
- Crear, editar, publicar, despublicar y eliminar noticias.
- Categoría, municipio, imagen de portada, medio asociado y destacado.
- Contadores de noticias, publicadas, borradores y medios activos.
- Lectura del directorio de medios activos para atribuir publicaciones.

## Seguridad
- Las políticas RLS permiten escritura a cualquier usuario autenticado.
- El público solo puede leer noticias con estado `published` y medios activos.
- No se requiere asignar permisos por perfil; la autenticación de Supabase es el control de acceso.
- No compartas contraseñas, tokens ni claves privadas en el chat o en el repositorio.

## Compartir noticias y medios asociados
- Al compartir una noticia publicada, Facebook, WhatsApp y otras plataformas compatibles pueden leer los metadatos Open Graph de su página individual. La imagen usada es la fotografía de portada; si no hay una, se usa el logo general.
- Configura `NEXT_PUBLIC_SITE_URL` con el dominio público definitivo para generar URL canónicas correctas.
- En el panel `/admin`, abre **Medios asociados** para registrar emisoras, canales o medios digitales. Activa “Mostrar en el directorio público” para que aparezca en la web.
- Para radio, introduce en el campo de señal una URL directa de audio compatible con el navegador. Para TV, introduce la URL de inserción (embed) del reproductor, no necesariamente la URL de la página pública del canal.
- Las plataformas sociales pueden conservar temporalmente vistas previas antiguas en caché; después del despliegue, vuelve a solicitar la actualización de la URL en la herramienta de depuración de compartidos de la red social correspondiente.
