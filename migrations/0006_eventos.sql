-- 0006 · Eventos: outbox del patrón productor-consumidor (§6.1 del plan, regla 14 de CLAUDE.md).
-- El caso de uso guarda su dato y, en la MISMA transacción, deja un evento 'pendiente'. Responde enseguida.
-- Lo no crítico (borrador del parte, avisos, PDF) lo hace después un consumidor idempotente que marca el evento
-- 'procesado'; tras varios intentos fallidos lo pasa a 'fallido', que hace de DLQ y se revisa a mano.
-- Si el consumidor se cae, el movimiento ya quedó guardado: nada se pierde ni se bloquea.
-- Idempotente: CREATE TABLE/INDEX IF NOT EXISTS, CREATE OR REPLACE FUNCTION, DROP POLICY IF EXISTS + CREATE POLICY.

CREATE TABLE IF NOT EXISTS eventos (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo         text NOT NULL CHECK (length(trim(tipo)) > 0),
  payload      jsonb NOT NULL DEFAULT '{}'::jsonb,
  estado       text NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'procesado', 'fallido')),
  intentos     integer NOT NULL DEFAULT 0 CHECK (intentos >= 0),
  ultimo_error text,
  creado_en    timestamptz NOT NULL DEFAULT now(),
  procesado_en timestamptz,
  CHECK (estado <> 'procesado' OR procesado_en IS NOT NULL)
);

-- El consumidor pide "los pendientes más viejos primero": este índice responde justo esa consulta.
CREATE INDEX IF NOT EXISTS eventos_estado_creado_idx ON eventos (estado, creado_en);

-- Productor del caso "registrar movimiento": guarda el movimiento y su evento en una sola transacción.
-- Las reglas (tipo válido, fecha no futura, id uuid) ya las validó src/domain/movimiento.js; aquí solo se guarda.
-- Idempotente por el id del cliente: si el mismo movimiento llega dos veces (reintento o cola offline),
-- la segunda vez no inserta nada, no duplica el evento y devuelve false.
-- SECURITY INVOKER (por omisión): corre con los permisos de quien llama, así que la RLS de movimientos y eventos aplica.
CREATE OR REPLACE FUNCTION public.registrar_movimiento(
  p_id        uuid,
  p_alumno_id uuid,
  p_tipo      text,
  p_fecha     date,
  p_motivo    text
) RETURNS boolean
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  filas integer;
BEGIN
  INSERT INTO public.movimientos (id, alumno_id, tipo, fecha, motivo, creado_por)
  VALUES (p_id, p_alumno_id, p_tipo, p_fecha, p_motivo, auth.uid())
  ON CONFLICT (id) DO NOTHING;
  GET DIAGNOSTICS filas = ROW_COUNT;

  IF filas = 0 THEN
    RETURN false;
  END IF;

  INSERT INTO public.eventos (tipo, payload)
  VALUES (
    'MovimientoRegistrado',
    jsonb_build_object('id', p_id, 'alumno_id', p_alumno_id, 'tipo', p_tipo, 'fecha', p_fecha)
  );
  RETURN true;
END
$$;

-- RLS: quien puede registrar deja eventos (los produce el caso de uso con su sesión); solo la admin los lee
-- (panel de la DLQ). No hay políticas de UPDATE ni DELETE: el consumidor corre del lado del servidor con la
-- llave de servicio, que no pasa por RLS.
ALTER TABLE eventos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS eventos_alta ON eventos;
CREATE POLICY eventos_alta ON eventos FOR INSERT
  WITH CHECK (public.puede_registrar());

DROP POLICY IF EXISTS eventos_lectura ON eventos;
CREATE POLICY eventos_lectura ON eventos FOR SELECT
  USING (public.es_admin());
