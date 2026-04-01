# Orbitax

Catalogo de productos con Next.js y Supabase.

Incluye:
- catalogo publico visual
- login admin con Supabase Auth
- alta, edicion y borrado de productos
- subida de imagenes a Supabase Storage
- panel separado en `/admin/products`

## Requisitos

- Node.js 20+
- un proyecto de Supabase

## Variables de entorno

Crea `.env.local` usando `.env.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Desarrollo local

```bash
npm install
npm run dev
```

## Configuracion de Supabase

1. Ejecuta el contenido de `supabase/schema.sql` en el SQL Editor.
2. Verifica que exista el bucket `product-images`.
3. Crea un usuario admin en `Authentication > Users`.

## Deploy en Vercel

1. Sube el repo a GitHub.
2. Importa el proyecto en Vercel.
3. Configura estas variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Haz deploy.

## Flujo de uso

- `/` muestra el catalogo publico
- `/admin` inicia sesion
- `/admin/products` gestiona productos
- `/products/new` crea productos
- `/products/[id]/edit` edita productos
