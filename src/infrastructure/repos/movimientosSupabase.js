// MovimientosRepo sobre Supabase: mismo contrato que movimientosMemoria.js (tests/contratos/movimientosRepo.contrato.js).
// registrarMovimiento llama a la función registrar_movimiento (migración 0006), que guarda el movimiento y su
// evento MovimientoRegistrado en una sola transacción (outbox, regla 14) y no duplica si el id ya existía.
import { datosOError } from './respuestaSupabase.js';
import { rangoDelMes } from './rangoDelMes.js';

const TABLA = 'movimientos';
const COLUMNAS = 'id, alumno_id, tipo, fecha, motivo';

const aMovimiento = (fila) => ({
  id: fila.id,
  alumnoId: fila.alumno_id,
  tipo: fila.tipo,
  fecha: fila.fecha,
  motivo: fila.motivo,
});

export function crearMovimientosSupabase(cliente) {
  const listar = async (filtrar, accion) => {
    const consulta = filtrar(cliente.from(TABLA).select(COLUMNAS)).order('fecha');
    return datosOError(await consulta, accion).map(aMovimiento);
  };

  return {
    async registrarMovimiento(movimiento) {
      const creado = datosOError(
        await cliente.rpc('registrar_movimiento', {
          p_id: movimiento.id,
          p_alumno_id: movimiento.alumnoId,
          p_tipo: movimiento.tipo,
          p_fecha: movimiento.fecha,
          p_motivo: movimiento.motivo,
        }),
        'registrar el movimiento',
      );
      return { creado: creado === true };
    },

    async delMes(anio, mes) {
      const { desde, hasta } = rangoDelMes(anio, mes);
      return listar((q) => q.gte('fecha', desde).lt('fecha', hasta), 'leer los movimientos del mes');
    },

    async deAlumno(alumnoId) {
      return listar((q) => q.eq('alumno_id', alumnoId), 'leer los movimientos del alumno');
    },
  };
}
