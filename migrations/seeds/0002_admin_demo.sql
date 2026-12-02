-- Semilla 0002 · Usuarias demo (admin y editora). SOLO entorno demo: npm run db:seed:demo (regla 6 de CLAUDE.md).
-- Correos con el dominio reservado .test: no pertenecen a nadie.
-- La contraseña NO está en el repo: llega del entorno (DEMO_PASSWORD) como parámetro sunshine.demo_password,
-- que el runner fija solo durante esta transacción.
-- Portable: en Supabase crea usuarias reales de Supabase Auth (con contraseña cifrada con bcrypt) para poder
-- iniciar sesión en la demo; en un PostgreSQL puro (CI) crea la fila mínima de la tabla compatible de 0000.
-- Idempotente: ids fijos + ON CONFLICT DO NOTHING.

DO $$
DECLARE
  es_supabase   boolean;
  contrasena    text := nullif(current_setting('sunshine.demo_password', true), '');
  esquema_cifra text;
  usuaria       record;
BEGIN
  -- La tabla de 0000 solo tiene id, email y created_at; la de Supabase Auth tiene encrypted_password.
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'auth' AND table_name = 'users' AND column_name = 'encrypted_password'
  ) INTO es_supabase;

  IF es_supabase AND contrasena IS NULL THEN
    RAISE NOTICE 'Sin DEMO_PASSWORD: no se crean las usuarias demo en Supabase Auth.';
    RETURN;
  END IF;

  SELECT n.nspname INTO esquema_cifra
  FROM pg_extension e JOIN pg_namespace n ON n.oid = e.extnamespace
  WHERE e.extname = 'pgcrypto';

  FOR usuaria IN
    SELECT * FROM (VALUES
      ('a0000000-0000-4000-8000-000000000001'::uuid, 'admin@demo.sunshine.test',   'Directora Demo', 'admin'),
      ('a0000000-0000-4000-8000-000000000002'::uuid, 'editora@demo.sunshine.test', 'Asistente Demo', 'editora')
    ) AS u (id, email, nombre, rol)
  LOOP
    IF es_supabase THEN
      -- Los *_token van en '' y no en NULL: Supabase Auth falla al leer NULL en esas columnas.
      EXECUTE format(
        'INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                                 raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                                 confirmation_token, recovery_token, email_change_token_new, email_change)
         VALUES (''00000000-0000-0000-0000-000000000000'', $1, ''authenticated'', ''authenticated'', $2,
                 %1$I.crypt($3, %1$I.gen_salt(''bf'')), now(),
                 ''{"provider": "email", "providers": ["email"]}'', ''{}'', now(), now(), '''', '''', '''', '''')
         ON CONFLICT (id) DO NOTHING',
        esquema_cifra)
      USING usuaria.id, usuaria.email, contrasena;

      EXECUTE
        'INSERT INTO auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
         VALUES ($1, $1, $1::text, ''email'', jsonb_build_object(''sub'', $1::text, ''email'', $2), now(), now(), now())
         ON CONFLICT DO NOTHING'
      USING usuaria.id, usuaria.email;
    ELSE
      INSERT INTO auth.users (id, email) VALUES (usuaria.id, usuaria.email) ON CONFLICT (id) DO NOTHING;
    END IF;

    INSERT INTO perfiles (id, nombre_completo, rol)
    VALUES (usuaria.id, usuaria.nombre, usuaria.rol)
    ON CONFLICT (id) DO NOTHING;
  END LOOP;
END
$$;
