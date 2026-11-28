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
