// Parte Mensual: final = inicial + ingresos − egresos − traslados, separado por niñas (F) y varones (M).
// Función pura: no lee la base ni el reloj. El caso de uso le pasa el inicial y los movimientos del mes.
// Crece caso por caso con tests/unit/dominio/parteMensual.test.js (TDD: el test manda).
import { ErrorValidacion } from './errores.js';
import { TIPOS_MOVIMIENTO } from './movimiento.js';

const contar = (movimientos, tipo, sexo) =>
  movimientos.filter((m) => m.tipo === tipo && m.sexo === sexo).length;

export function calcularParteMensual({ inicial, movimientos }) {
  for (const movimiento of movimientos) {
    if (!TIPOS_MOVIMIENTO.includes(movimiento.tipo)) {
      throw new ErrorValidacion('tipo', `El tipo debe ser ${TIPOS_MOVIMIENTO.join(', ')}.`);
    }
  }

  const finalF =
    inicial.F +
    contar(movimientos, 'ingreso', 'F') -
    contar(movimientos, 'egreso', 'F') -
    contar(movimientos, 'traslado', 'F');
  const finalM =
    inicial.M +
    contar(movimientos, 'ingreso', 'M') -
    contar(movimientos, 'egreso', 'M') -
    contar(movimientos, 'traslado', 'M');

  // Un final negativo significa que se registró una baja de más: el parte no puede cerrarse así.
  if (finalF < 0 || finalM < 0) {
    throw new ErrorValidacion('movimientos', 'El final del mes no puede ser negativo.');
  }

  return { final: { F: finalF, M: finalM }, total: { final: finalF + finalM } };
}
