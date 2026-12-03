import { describe, it, expect } from 'vitest';
import { calcularParteMensual } from '../../../src/domain/parteMensual.js';
import { ErrorValidacion } from '../../../src/domain/errores.js';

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

  it('calcularParteMensual_egresoDeUnVaron_restaSoloAM', () => {
    // Arrange: mismo inicial { F: 10, M: 12 } y un movimiento { tipo: 'egreso', sexo: 'M' }
    const inicial = { F: 10, M: 12 };
    const movimientos = [{ tipo: 'egreso', sexo: 'M' }];

    // Act
    const parte = calcularParteMensual({ inicial, movimientos });

    // Assert: final F = 10 (sin cambio) y final M = 11
    expect(parte.final.F).toBe(10);
    expect(parte.final.M).toBe(11);
  });

  it('calcularParteMensual_trasladoDeUnaNina_restaSoloAF', () => {
    // Arrange: mismo inicial { F: 10, M: 12 } y un movimiento { tipo: 'traslado', sexo: 'F' }
    const inicial = { F: 10, M: 12 };
    const movimientos = [{ tipo: 'traslado', sexo: 'F' }];

    // Act
    const parte = calcularParteMensual({ inicial, movimientos });

    // Assert: final F = 9 y final M = 12 (sin cambio)
    expect(parte.final.F).toBe(9);
    expect(parte.final.M).toBe(12);
  });

  it('calcularParteMensual_variosMovimientos_totalEsFMasM', () => {
    // Arrange: inicial { F: 10, M: 12 }, un ingreso F, un ingreso M y un egreso M
    const inicial = { F: 10, M: 12 };
    const movimientos = [
      { tipo: 'ingreso', sexo: 'F' },
      { tipo: 'ingreso', sexo: 'M' },
      { tipo: 'egreso', sexo: 'M' }
    ];

    // Act
    const parte = calcularParteMensual({ inicial, movimientos });

    // Assert: parte.total.final = 23 (F 11 + M 12)
    expect(parte.total.final).toBe(23);
  });

  it('calcularParteMensual_finalNegativo_lanzaErrorValidacion', () => {
    // Arrange: inicial { F: 0, M: 0 } y un egreso F
    const inicial = { F: 0, M: 0 };
    const movimientos = [{ tipo: 'egreso', sexo: 'F' }];

    // Act & Assert
    expect(() => calcularParteMensual({ inicial, movimientos })).toThrow(ErrorValidacion);
  });

  it('calcularParteMensual_tipoDesconocido_lanzaErrorValidacion', () => {
    // Arrange: un movimiento { tipo: 'baja', sexo: 'F' }
    const inicial = { F: 10, M: 12 };
    const movimientos = [{ tipo: 'baja', sexo: 'F' }];

    // Act & Assert
    expect(() => calcularParteMensual({ inicial, movimientos })).toThrow(ErrorValidacion);
  });
});