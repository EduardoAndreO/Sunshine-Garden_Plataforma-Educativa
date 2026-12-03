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
});