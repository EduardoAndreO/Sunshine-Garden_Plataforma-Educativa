-- 0000 · Compatibilidad con Supabase Auth (§5 regla 4 del plan).
-- En Supabase el esquema auth, la tabla auth.users y la función auth.uid() ya existen y NO se tocan.
-- En un PostgreSQL puro (el del CI u otro servidor) se crean versiones mínimas para que las FK a auth.users
-- y las políticas RLS que usan auth.uid() se puedan crear igual. Idempotente: cada objeto se crea solo si falta.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'auth') THEN
    EXECUTE 'CREATE SCHEMA auth';
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'auth' AND table_name = 'users'
  ) THEN
    EXECUTE 'CREATE TABLE auth.users (
      id         uuid PRIMARY KEY,
      email      text UNIQUE,
      created_at timestamptz NOT NULL DEFAULT now()
    )';
  END IF;
END
$$;

-- Igual que en Supabase: el id del usuario sale del claim "sub" del JWT de la petición.
-- Sin sesión devuelve NULL, así que ninguna política que compare con auth.uid() deja pasar.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'auth' AND p.proname = 'uid'
  ) THEN
    EXECUTE $fn$
      CREATE FUNCTION auth.uid() RETURNS uuid
      LANGUAGE sql STABLE
      AS $body$
        SELECT nullif(
          coalesce(
            current_setting('request.jwt.claim.sub', true),
            current_setting('request.jwt.claims', true)::jsonb ->> 'sub'
          ),
          ''
        )::uuid
      $body$
    $fn$;
  END IF;
END
$$;
