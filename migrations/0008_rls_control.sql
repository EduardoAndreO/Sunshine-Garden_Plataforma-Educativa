-- 0008 · RLS en la tabla de control de migraciones.
-- schema_migrations la crea el runner (scripts/lib/migrador.js) en el esquema public. En Supabase, toda tabla de
-- public sin RLS queda expuesta por la API REST a cualquiera con la anon key. Con RLS activo y SIN políticas,
-- nadie la lee ni la escribe por la API; el runner sigue funcionando porque se conecta como dueño de la tabla.
-- Idempotente: activar RLS dos veces deja lo mismo.

ALTER TABLE schema_migrations ENABLE ROW LEVEL SECURITY;
