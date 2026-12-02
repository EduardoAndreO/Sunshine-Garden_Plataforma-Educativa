-- 0007 · Configuración del centro (clave → valor jsonb).
-- El plan pide un seed de "roles y configuración por defecto" (seeds/0001_roles_config.sql), pero ninguna tabla
-- de 0002 guardaba esa configuración. Va en una migración nueva en vez de editar 0002 (regla 13).
-- Guarda catálogos que casi no cambian (grados, cargos del Gobierno Escolar, tipos de acta) para que la UI
-- no los tenga escritos a mano y la directora pueda ajustarlos sin tocar código (principio 9).
-- Idempotente: CREATE TABLE IF NOT EXISTS, DROP POLICY/TRIGGER IF EXISTS + CREATE.

CREATE TABLE IF NOT EXISTS configuracion (
  clave          text PRIMARY KEY CHECK (clave ~ '^[a-z][a-z0-9_]*$'),
  valor          jsonb NOT NULL,
  descripcion    text NOT NULL,
  actualizado_en timestamptz NOT NULL DEFAULT now()
);

-- Las dos usuarias leen la configuración; solo la admin la cambia.
ALTER TABLE configuracion ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS configuracion_lectura ON configuracion;
CREATE POLICY configuracion_lectura ON configuracion FOR SELECT
  USING (public.puede_registrar());

DROP POLICY IF EXISTS configuracion_alta ON configuracion;
CREATE POLICY configuracion_alta ON configuracion FOR INSERT
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS configuracion_cambio ON configuracion;
CREATE POLICY configuracion_cambio ON configuracion FOR UPDATE
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

DROP POLICY IF EXISTS configuracion_baja ON configuracion;
CREATE POLICY configuracion_baja ON configuracion FOR DELETE
  USING (public.es_admin());

DROP TRIGGER IF EXISTS configuracion_auditoria ON configuracion;
CREATE TRIGGER configuracion_auditoria AFTER INSERT OR UPDATE OR DELETE ON configuracion
  FOR EACH ROW EXECUTE FUNCTION public.registrar_auditoria();
