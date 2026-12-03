// Parte Mensual: final = inicial + ingresos − egresos − traslados, separado por niñas (F) y varones (M).
// Función pura: no lee la base ni el reloj. El caso de uso le pasa el inicial y los movimientos del mes.
// Crece caso por caso con tests/unit/dominio/parteMensual.test.js (TDD: el test manda).

const contarIngresos = (movimientos, sexo) =>
  movimientos.filter((m) => m.tipo === 'ingreso' && m.sexo === sexo).length;

export function calcularParteMensual({ inicial, movimientos }) {
  return {
    final: {
      F: inicial.F + contarIngresos(movimientos, 'F'),
      M: inicial.M + contarIngresos(movimientos, 'M'),
    },
  };
}
