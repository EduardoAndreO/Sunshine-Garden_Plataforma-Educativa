// Desglose del Parte Mensual en las columnas del libro: Inicial | Ingresos | Egresos | Traslados | Final,
// cada una por niñas (F) y varones (M). Propuesto por la IA para la pantalla del parte (entregable 15);
// Eduardo lo revisa antes de la defensa (regla 11, ver docs/bitacora-ia.md).
import { describe, it, expect } from 'vitest';
import { calcularParteMensual, desglosarMovimientos } from '../../../src/domain/parteMensual.js';

const mov = (tipo, sexo) => ({ tipo, sexo });

describe('desglosarMovimientos', () => {
  it('desglosarMovimientos_sinMovimientos_todoEnCero', () => {
    const desglose = desglosarMovimientos([]);

    expect(desglose).toEqual({
      ingresos: { F: 0, M: 0 },
      egresos: { F: 0, M: 0 },
      traslados: { F: 0, M: 0 },
    });
  });

  it('desglosarMovimientos_mezclaDeTiposYSexos_cuentaCadaColumnaPorSexo', () => {
    const movimientos = [mov('ingreso', 'M'), mov('egreso', 'F'), mov('ingreso', 'M'), mov('traslado', 'F')];

    const desglose = desglosarMovimientos(movimientos);

    expect(desglose.ingresos).toEqual({ F: 0, M: 2 });
    expect(desglose.egresos).toEqual({ F: 1, M: 0 });
    expect(desglose.traslados).toEqual({ F: 1, M: 0 });
  });
});

describe('calcularParteMensual · columnas del libro', () => {
  it('calcularParteMensual_conMovimientos_devuelveInicialYDesgloseJuntoAlFinal', () => {
    const inicial = { F: 7, M: 5 };
    const movimientos = [mov('ingreso', 'M'), mov('egreso', 'F')];

    const parte = calcularParteMensual({ inicial, movimientos });

    expect(parte.inicial).toEqual({ F: 7, M: 5 });
    expect(parte.ingresos).toEqual({ F: 0, M: 1 });
    expect(parte.egresos).toEqual({ F: 1, M: 0 });
    expect(parte.final).toEqual({ F: 6, M: 6 });
  });
});
