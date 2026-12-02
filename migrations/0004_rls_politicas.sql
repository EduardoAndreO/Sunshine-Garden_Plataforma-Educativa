-- 0004 · Seguridad a nivel de fila (RLS) en las 11 tablas del dominio (§4 del plan, regla 7 de CLAUDE.md).
-- Permisos por rol EN LA BASE, no solo en la UI:
--   admin   → lee, inserta, actualiza y borra todo; es la única que gestiona perfiles.
--   editora → lee, inserta y actualiza; no borra nada ni toca perfiles ajenos.
--   sin sesión o sin perfil activo → no ve ni escribe nada (auth.uid() es NULL y rol_actual() también).
-- Idempotente: CREATE OR REPLACE FUNCTION, ENABLE RLS (repetirlo no cambia nada) y DROP POLICY IF EXISTS + CREATE POLICY.
-- Las políticas no llevan "TO authenticated" a propósito: ese rol solo existe en Supabase y así el mismo
-- archivo corre en el PostgreSQL puro del CI. Sin sesión, la condición del rol ya da falso.
-- auditoria (0005) y eventos (0006) activan su RLS en sus propias migraciones.

-- Rol de quien hace la petición, o NULL si no tiene sesión o su perfil está inactivo.
-- SECURITY DEFINER: lee perfiles sin pasar por la RLS de perfiles (si no, la política de perfiles
-- se llamaría a sí misma en un ciclo infinito). search_path fijo para que nadie lo secuestre.
CREATE OR REPLACE FUNCTION public.rol_actual() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT p.rol FROM public.perfiles p WHERE p.id = auth.uid() AND p.activo
$$;

CREATE OR REPLACE FUNCTION public.es_admin() RETURNS boolean
LANGUAGE sql STABLE
SET search_path = public, pg_temp
AS $$
  SELECT coalesce(public.rol_actual() = 'admin', false)
$$;

-- admin y editora: las dos usuarias que registran en los libros.
CREATE OR REPLACE FUNCTION public.puede_registrar() RETURNS boolean
LANGUAGE sql STABLE
SET search_path = public, pg_temp
AS $$
  SELECT coalesce(public.rol_actual() IN ('admin', 'editora'), false)
$$;

-- Perfiles: cada usuaria ve el suyo; la admin ve y gestiona todos (alta de la asistente, desactivarla).
ALTER TABLE perfiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS perfiles_lectura ON perfiles;
CREATE POLICY perfiles_lectura ON perfiles FOR SELECT
  USING (id = auth.uid() OR public.es_admin());

DROP POLICY IF EXISTS perfiles_alta ON perfiles;
CREATE POLICY perfiles_alta ON perfiles FOR INSERT
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS perfiles_cambio ON perfiles;
CREATE POLICY perfiles_cambio ON perfiles FOR UPDATE
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS perfiles_baja ON perfiles;
CREATE POLICY perfiles_baja ON perfiles FOR DELETE
  USING (public.es_admin());

-- Las 10 tablas de los libros siguen la misma regla: leer, insertar y actualizar si puede registrar;
-- borrar solo la admin. Un bucle en vez de 40 sentencias casi iguales (principio 4, DRY):
-- agregar una tabla nueva a la regla es agregar un nombre a la lista.
DO $$
DECLARE
  tabla text;
BEGIN
  FOREACH tabla IN ARRAY ARRAY[
    'alumnos', 'encargados', 'alumno_encargado', 'movimientos', 'partes_mensuales',
    'bienes', 'bien_historial', 'asistencia_docente', 'actas', 'cargos_gobierno'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tabla);

    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', tabla || '_lectura', tabla);
    EXECUTE format(
      'CREATE POLICY %I ON %I FOR SELECT USING (public.puede_registrar())',
      tabla || '_lectura', tabla);

    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', tabla || '_alta', tabla);
    EXECUTE format(
      'CREATE POLICY %I ON %I FOR INSERT WITH CHECK (public.puede_registrar())',
      tabla || '_alta', tabla);

    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', tabla || '_cambio', tabla);
    EXECUTE format(
      'CREATE POLICY %I ON %I FOR UPDATE USING (public.puede_registrar()) WITH CHECK (public.puede_registrar())',
      tabla || '_cambio', tabla);

    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', tabla || '_baja', tabla);
    EXECUTE format(
      'CREATE POLICY %I ON %I FOR DELETE USING (public.es_admin())',
      tabla || '_baja', tabla);
  END LOOP;
END
$$;
