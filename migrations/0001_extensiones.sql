-- 0001 · Extensiones. Idempotente con IF NOT EXISTS.
-- pgcrypto: gen_random_uuid() también en servidores que no la traen de fábrica.
-- pg_trgm: búsqueda de alumnos por parte del nombre (criterio de éxito: teléfono del encargado en < 15 s).
-- En Supabase ambas ya están en el esquema "extensions" y esto no hace nada.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
