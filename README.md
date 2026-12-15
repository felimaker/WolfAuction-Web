# WolfAuction Web

Sitio web oficial de **WolfAuction** para la formación en subastas de activos en EE. UU., incluyendo página principal, workshop gratuito, curso en vivo y sistema de pre-registro conectado a Supabase.

## Stack

- **Vite** (MPA) + **npm**
- **Supabase** (`@supabase/supabase-js`) para almacenamiento seguro de pre-registros
- **CSS modular** con sistema de diseño unificado

## Configuración local

1. Instala las dependencias:
   ```bash
   npm install
   ```

2. Crea tu archivo `.env` a partir de `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.

3. Aplica el esquema SQL en Supabase usando [supabase/schema.sql](supabase/schema.sql).

4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

5. Compila para producción:
   ```bash
   npm run build
   ```

## Estructura principal

- `index.html` — Portada principal con hero, logo y formulario de pre-registro rápido
- `workshop.html` — Página del Workshop gratuito con video y registro
- `curso-wolfauction-eeuu.html` — Información completa del Curso en Vivo
- `flow/` — Páginas de registro, evento y confirmación
- `src/components/` — Barra de navegación, pie de página y formulario de pre-registro con validación y protección XSS
- `src/lib/supabase.js` — Cliente de Supabase
- `supabase/schema.sql` — Definición de `public.pre_registrations`, RLS y restricciones
