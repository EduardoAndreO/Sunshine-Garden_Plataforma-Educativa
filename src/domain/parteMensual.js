// Parte Mensual: final = inicial + ingresos − egresos − traslados, separado por niñas (F) y varones (M).
// Función pura: no lee la base ni el reloj. El caso de uso le pasa el inicial y los movimientos del mes.
// Crece caso por caso con tests/unit/dominio/parteMensual.test.js (TDD: el test manda).
import { ErrorValidacion } from './errores.js';
import { TIPOS_MOVIMIENTO } from './movimiento.js';

const contar = (movimientos, tipo, sexo) =>
  movimientos.filter((m) => m.tipo === tipo && m.sexo === sexo).length;

function validarTipos(movimientos) {
  const desconocido = movimientos.find((m) => !TIPOS_MOVIMIENTO.includes(m.tipo));
  if (desconocido) {
    throw new ErrorValidacion('tipo', `El tipo debe ser ${TIPOS_MOVIMIENTO.join(', ')}.`);
  }
}

export function calcularFinalPorSexo(inicialDelSexo, movimientos, sexo) {
  const final =
    inicialDelSexo +
    contar(movimientos, 'ingreso', sexo) -
    contar(movimientos, 'egreso', sexo) -
    contar(movimientos, 'traslado', sexo);

  // Un final negativo significa que se registró una baja de más: el parte no puede cerrarse así.
  if (final < 0) throw new ErrorValidacion('movimientos', 'El final del mes no puede ser negativo.');
  return final;
}

// El parte cuadra cuando el final de cada sexo coincide con la matrícula activa: la meta es 0 diferencias.
export function cuadraConMatricula(final, matricula) {
  return final.F === matricula.F && final.M === matricula.M;
}

const porSexo = (movimientos, tipo) => ({
  F: contar(movimientos, tipo, 'F'),
  M: contar(movimientos, tipo, 'M'),
});

// Las columnas del libro entre el inicial y el final: cuántos ingresos, egresos y traslados hubo por sexo.
export function desglosarMovimientos(movimientos) {
  return {
    ingresos: porSexo(movimientos, 'ingreso'),
    egresos: porSexo(movimientos, 'egreso'),
    traslados: porSexo(movimientos, 'traslado'),
  };
}

export function calcularParteMensual({ inicial, movimientos }) {
  validarTipos(movimientos);

  const final = {
    F: calcularFinalPorSexo(inicial.F, movimientos, 'F'),
    M: calcularFinalPorSexo(inicial.M, movimientos, 'M'),
  };
  return {
    inicial: { F: inicial.F, M: inicial.M },
    ...desglosarMovimientos(movimientos),
    final,
    total: { final: final.F + final.M },
  };
}
