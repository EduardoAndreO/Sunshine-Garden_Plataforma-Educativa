-- Semilla 0004 · Sincroniza la contraseña de las usuarias demo con DEMO_PASSWORD. SOLO entorno demo.
-- Por qué existe: 0002 crea las usuarias con ON CONFLICT DO NOTHING, así que si DEMO_PASSWORD cambia después
-- del primer sembrado, volver a sembrar NO cambiaba la contraseña y el login seguía pidiendo la vieja.
-- Con esta semilla, cambiar DEMO_PASSWORD en .env y correr `npm run db:seed:demo` deja la contraseña nueva.
-- Idempotente: solo actualiza si la contraseña guardada no coincide; correrla dos veces deja lo mismo.
-- Portable: en un PostgreSQL puro (CI) auth.users no tiene contraseña y la semilla no hace nada.

DO $$
DECLARE
  contrasena    text := nullif(current_setting('sunshine.demo_password', true), '');
  esquema_cifra text;
BEGIN
  IF contrasena IS NULL OR NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'auth' AND table_name = 'users' AND column_name = 'encrypted_password'
  ) THEN
    RETURN;
  END IF;

  SELECT n.nspname INTO esquema_cifra
  FROM pg_extension e JOIN pg_namespace n ON n.oid = e.extnamespace
  WHERE e.extname = 'pgcrypto';

  EXECUTE format(
    'UPDATE auth.users
        SET encrypted_password = %1$I.crypt($1, %1$I.gen_salt(''bf'')), updated_at = now()
      WHERE id IN (''a0000000-0000-4000-8000-000000000001'', ''a0000000-0000-4000-8000-000000000002'')
        AND encrypted_password IS DISTINCT FROM %1$I.crypt($1, encrypted_password)',
    esquema_cifra)
  USING contrasena;
END
$$;
