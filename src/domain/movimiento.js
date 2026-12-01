// Movimiento de matrícula: lo que cambia el Parte Mensual (final = inicial + ingresos − egresos − traslados).
// El id lo genera el cliente desde que se crea el registro (regla 5): si la red falla y se reenvía,
// llega el mismo id y la PK de la tabla movimientos evita el doble egreso.
import { ErrorValidacion } from './errores.js';
import { esFechaIsoValida, esFechaFutura } from './fechas.js';

export { ErrorValidacion };

export const TIPOS_MOVIMIENTO = Object.freeze(['ingreso', 'egreso', 'traslado']);

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const esUuid = (valor) => typeof valor === 'string' && FORMATO_UUID.test(valor);

function normalizarMotivo(motivo) {
  if (typeof motivo !== 'string') return null;
  const recortado = motivo.trim();
  return recortado === '' ? null : recortado;
}

function validarFecha(fecha, hoy) {
  if (!esFechaIsoValida(fecha)) {
    throw new ErrorValidacion('fecha', 'La fecha no existe o no tiene el formato AAAA-MM-DD.');
  }
  // Un movimiento registra algo que ya pasó: una fecha futura descuadraría el parte del mes actual.
  if (esFechaFutura(fecha, hoy)) {
    throw new ErrorValidacion('fecha', 'La fecha del movimiento no puede ser futura.');
  }
}

export function crearMovimiento({ id, alumnoId, tipo, fecha, motivo }, hoy) {
  if (!esUuid(id)) throw new ErrorValidacion('id', 'El movimiento necesita un id uuid generado en el cliente.');
  if (!esUuid(alumnoId)) throw new ErrorValidacion('alumnoId', 'Falta el alumno del movimiento.');
  if (!TIPOS_MOVIMIENTO.includes(tipo)) {
    throw new ErrorValidacion('tipo', `El tipo debe ser ${TIPOS_MOVIMIENTO.join(', ')}.`);
  }
  validarFecha(fecha, hoy);

  return Object.freeze({ id, alumnoId, tipo, fecha, motivo: normalizarMotivo(motivo) });
}
