// MovimientosRepo en memoria: mismo contrato que movimientosSupabase.js (tests/contratos/movimientosRepo.contrato.js).
import { rangoDelMes } from './rangoDelMes.js';

const porFecha = (a, b) => a.fecha.localeCompare(b.fecha);

export function crearMovimientosMemoria() {
  const movimientos = new Map();
  const copia = (movimiento) => ({ ...movimiento });

  return {
    // Idempotente por id, igual que la PK de la tabla: el segundo envío no duplica.
    async registrarMovimiento(movimiento) {
      if (movimientos.has(movimiento.id)) return { creado: false };
      movimientos.set(movimiento.id, copia(movimiento));
      return { creado: true };
    },

    async delMes(anio, mes) {
      const { desde, hasta } = rangoDelMes(anio, mes);
      return [...movimientos.values()]
        .filter((m) => m.fecha >= desde && m.fecha < hasta)
        .sort(porFecha)
        .map(copia);
    },

    async deAlumno(alumnoId) {
      return [...movimientos.values()].filter((m) => m.alumnoId === alumnoId).sort(porFecha).map(copia);
    },
  };
}
