-- 0003 · Índices. Solo donde se busca (§6.2): el sistema escribe poco y lee mucho.
-- Idempotente: CREATE INDEX IF NOT EXISTS. Las PK y los UNIQUE ya crean su propio índice.

-- Buscar un alumno por parte del nombre, sin importar mayúsculas (pg_trgm, migración 0001).
CREATE INDEX IF NOT EXISTS alumnos_nombre_trgm_idx
  ON alumnos USING gin (lower(nombre_completo) gin_trgm_ops);

-- Listado de alumnos activos del parte, por sexo.
CREATE INDEX IF NOT EXISTS alumnos_activo_sexo_idx ON alumnos (activo, sexo);

-- El parte mensual filtra movimientos por rango de fechas.
CREATE INDEX IF NOT EXISTS movimientos_fecha_idx ON movimientos (fecha);

-- Historial de movimientos de un alumno (las FK no crean índice en PostgreSQL).
CREATE INDEX IF NOT EXISTS movimientos_alumno_idx ON movimientos (alumno_id);

-- Del encargado a sus alumnos (la PK compuesta ya cubre alumno → encargado).
CREATE INDEX IF NOT EXISTS alumno_encargado_encargado_idx ON alumno_encargado (encargado_id);

-- Historial de un bien.
CREATE INDEX IF NOT EXISTS bien_historial_bien_idx ON bien_historial (bien_id);
