# Red Regional de Medios — Sur del Cesar y Magdalena Medio

Portal institucional desarrollado con Next.js 15, React 19, TypeScript y Supabase.

## Ejecutar localmente
Requisitos: Node.js 20 o superior.

```bash
npm install
cp .env.example .env.local
npm run dev
```
Abre http://localhost:3000.

## Configurar Supabase
Define las variables públicas en `.env.local` y en el entorno de despliegue:

```env
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA
```

Ejecuta `supabase/schema.sql` desde el SQL Editor del proyecto Supabase. Nunca publiques claves `service_role` ni secretos.

## Publicar
1. Sube el proyecto a un repositorio privado o público de GitHub.
2. Importa el repositorio desde Vercel.
3. Configura las variables públicas de Supabase en Vercel.
4. Despliega y verifica las rutas públicas y el panel `/admin`.

## Alcance de esta actualización
- Rediseño visual adaptable a móviles y escritorio, con identidad institucional azul, dorado y tonos cálidos.
- Navegación global, pie de página y páginas institucionales completas.
- Incorporación de misión, visión 2030, objetivo general, objetivos específicos, principios y metodología de trabajo, siguiendo el documento institucional.
- Secciones preparadas para noticias, medios asociados, municipios, radio, televisión y videoteca.
- Acceso de autenticación administrativa existente conservado.

## Antes de producción
Las páginas de noticias, directorio de medios, municipios y señales audiovisuales muestran estados de preparación porque aún no se han proporcionado registros verificados, enlaces de transmisión ni contenidos editoriales. El formulario/canal oficial de contacto requiere los datos institucionales. El panel actual autentica usuarios con Supabase, pero todavía no implementa operaciones CRUD ni autorización administrativa por roles. Configura y prueba las políticas RLS antes de permitir escrituras.
