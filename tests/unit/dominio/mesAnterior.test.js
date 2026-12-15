// El inicial de un mes es el final del mes anterior: hace falta saber cuál es, también en enero.
// Propuesto por la IA para la pantalla del parte (entregable 15); Eduardo lo revisa (regla 11).
import { describe, it, expect } from 'vitest';
import { mesAnterior } from '../../../src/domain/fechas.js';

describe('mesAnterior', () => {
  it('mesAnterior_noviembre_devuelveOctubreDelMismoAnio', () => {
    expect(mesAnterior(2026, 11)).toEqual({ anio: 2026, mes: 10 });
  });

  it('mesAnterior_enero_devuelveDiciembreDelAnioAnterior', () => {
    expect(mesAnterior(2027, 1)).toEqual({ anio: 2026, mes: 12 });
  });
});
