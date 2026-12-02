-- 0005 · Auditoría: quién cambió qué y cuándo (§4 y §7 del plan).
-- Un trigger en cada tabla del dominio copia la fila antes y después del cambio en jsonb.
-- Es la evidencia si un parte no cuadra: se ve qué movimiento se tocó, por quién y a qué hora.
-- Idempotente: CREATE TABLE/INDEX IF NOT EXISTS, CREATE OR REPLACE FUNCTION y DROP TRIGGER IF EXISTS + CREATE TRIGGER.

CREATE TABLE IF NOT EXISTS auditoria (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tabla       text NOT NULL,
  operacion   text NOT NULL CHECK (operacion IN ('INSERT', 'UPDATE', 'DELETE')),
  -- text y no uuid: alumno_encargado tiene PK compuesta y no trae id (queda NULL, la fila completa va en antes/despues).
  registro_id text,
  antes       jsonb,
  despues     jsonb,
  usuario_id  uuid,
  creado_en   timestamptz NOT NULL DEFAULT now(),
  CHECK (antes IS NOT NULL OR despues IS NOT NULL)
);

-- "¿Qué pasó con esta tabla este mes?" es la consulta del panel admin.
CREATE INDEX IF NOT EXISTS auditoria_tabla_fecha_idx ON auditoria (tabla, creado_en);

-- SECURITY DEFINER: la editora no tiene permiso de escribir en auditoria (nadie lo tiene, ver RLS abajo),
-- pero sus cambios igual tienen que quedar registrados. La función corre con los permisos de su dueño.
CREATE OR REPLACE FUNCTION public.registrar_auditoria() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  fila_antes   jsonb := CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) END;
  fila_despues jsonb := CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) END;
BEGIN
  INSERT INTO public.auditoria (tabla, operacion, registro_id, antes, despues, usuario_id)
  VALUES (
    TG_TABLE_NAME,
    TG_OP,
    coalesce(fila_despues, fila_antes) ->> 'id',
    fila_antes,
    fila_despues,
    auth.uid()
  );
  RETURN NULL; -- trigger AFTER: el valor de retorno se ignora.
END
$$;

DO $$
DECLARE
  tabla text;
BEGIN
  FOREACH tabla IN ARRAY ARRAY[
    'perfiles', 'alumnos', 'encargados', 'alumno_encargado', 'movimientos', 'partes_mensuales',
    'bienes', 'bien_historial', 'asistencia_docente', 'actas', 'cargos_gobierno'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I', tabla || '_auditoria', tabla);
    EXECUTE format(
      'CREATE TRIGGER %I AFTER INSERT OR UPDATE OR DELETE ON %I
         FOR EACH ROW EXECUTE FUNCTION public.registrar_auditoria()',
      tabla || '_auditoria', tabla);
  END LOOP;
END
$$;

-- Solo la admin lee la auditoría y nadie la edita ni la borra: no hay políticas de INSERT, UPDATE ni DELETE,
-- así que con RLS activo esas operaciones se rechazan para cualquier usuaria. El trigger escribe igual porque
-- corre como dueño de la tabla.
ALTER TABLE auditoria ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS auditoria_lectura ON auditoria;
CREATE POLICY auditoria_lectura ON auditoria FOR SELECT
  USING (public.es_admin());
