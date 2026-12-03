// Parte Mensual: final = inicial + ingresos − egresos − traslados, separado por niñas (F) y varones (M).
// Función pura: no lee la base ni el reloj. El caso de uso le pasa el inicial y los movimientos del mes.
// Crece caso por caso con tests/unit/dominio/parteMensual.test.js (TDD: el test manda).

const contar = (movimientos, tipo, sexo) =>
  movimientos.filter((m) => m.tipo === tipo && m.sexo === sexo).length;

export function calcularParteMensual({ inicial, movimientos }) {
  return {
    final: {
      F:
        inicial.F +
        contar(movimientos, 'ingreso', 'F') -
        contar(movimientos, 'egreso', 'F') -
        contar(movimientos, 'traslado', 'F'),
      M:
        inicial.M +
        contar(movimientos, 'ingreso', 'M') -
        contar(movimientos, 'egreso', 'M') -
        contar(movimientos, 'traslado', 'M'),
    },
  };
}
