// Parte Mensual: final = inicial + ingresos − egresos − traslados, separado por niñas (F) y varones (M).
// Función pura: no lee la base ni el reloj. El caso de uso le pasa el inicial y los movimientos del mes.
// Por ahora solo cubre el mes sin movimientos; cada caso nuevo de tests/unit/dominio/parteMensual.test.js
// la hace crecer (TDD: el test manda).

export function calcularParteMensual({ inicial, movimientos }) {
  return { final: { F: inicial.F, M: inicial.M } };
}
