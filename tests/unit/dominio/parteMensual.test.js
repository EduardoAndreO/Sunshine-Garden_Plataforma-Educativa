import { describe, it, expect } from 'vitest';
import { calcularParteMensual } from '../../../src/domain/parteMensual.js';

describe('calcularParteMensual', () => {
  it('calcularParteMensual_sinMovimientos_finalIgualAlInicial', () => {
    // Arrange
    const inicial = { F: 10, M: 12 };
    const movimientos = [];

    // Act
    const parte = calcularParteMensual({ inicial, movimientos });

    // Assert
    expect(parte.final.F).toBe(10);
    expect(parte.final.M).toBe(12);
  });

  it('calcularParteMensual_ingresoDeUnaNina_sumaSoloAF', () => {
    // Arrange: mismo inicial { F: 10, M: 12 } y un movimiento { tipo: 'ingreso', sexo: 'F' }
    const inicial = { F: 10, M: 12 };
    const movimientos = [{ tipo: 'ingreso', sexo: 'F' }];

    // Act
    const parte = calcularParteMensual({ inicial, movimientos });

    // Assert: final F = 11 y final M = 12 (sin cambio)
    expect(parte.final.F).toBe(11);
    expect(parte.final.M).toBe(12);
  });
});