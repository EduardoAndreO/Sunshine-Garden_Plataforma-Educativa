## Qué
- Conecta el sitio de producción al proyecto Supabase `sunshine-garden` (solo datos ficticios). Las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` se cargaron en Vercel, fuera del repo.
- Regenera `docs/db-export.json` contra Supabase (PostgreSQL 17.12, 14 tablas). Entregable 9.
- Agrega la fila del 8-dic a la bitácora de IA (con las decisiones de Eduardo), la corrección del 8-dic y el checkpoint CP-12.

## Por qué
El login de producción decía "no configurado" (entregable 8) y el export era de una base local (entregable 9). Los datos reales de los libros del jardín no se usan (regla 6): solo sus formatos.

## Cómo probar
1. Abrir https://sunshine-garden-lyart.vercel.app/admin sin sesión: redirige a `/login` (307).
2. Iniciar sesión con `admin@demo.sunshine.test` y la contraseña demo: entra al portal.
3. Ya verificado: `db:migrate` ×2 (9 aplicadas, luego 0), `db:seed:demo` ×2, `alumnos` con sesión = 13 y sin sesión = [] (RLS).

Principios 6, 7 y 12.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
