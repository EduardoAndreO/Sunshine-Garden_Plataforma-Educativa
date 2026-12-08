import { describe, it, expect } from 'vitest';
import { generarParteMensual } from '../../../src/application/generarParteMensual.js';
import { crearAlumnosMemoria } from '../../../src/infrastructure/repos/alumnosMemoria.js';
import { crearMovimientosMemoria } from '../../../src/infrastructure/repos/movimientosMemoria.js';

describe('generarParteMensual', () => {
  it('generarParteMensual_egresoDeUnaNinaEnElMes_restaUnoAF', async () => {
    // Arrange
    const alumnosRepo = crearAlumnosMemoria([
      { id: 'alumna-1', nombreCompleto: 'Ana', sexo: 'F', activo: true },
      { id: 'alumna-2', nombreCompleto: 'Bea', sexo: 'F', activo: false },
    ]);
    const movimientosRepo = crearMovimientosMemoria();
    await movimientosRepo.registrarMovimiento({
      id: 'movimiento-noviembre',
      alumnoId: 'alumna-2',
      tipo: 'egreso',
      fecha: '2026-11-15',
    });

    // Act
    const parte = await generarParteMensual({
      alumnosRepo,
      movimientosRepo,
      anio: 2026,
      mes: 11,
      inicial: { F: 2, M: 0 },
    });

    // Assert
    expect(parte.final.F).toBe(1);
  });

  it('generarParteMensual_movimientoDeOtroMes_noCuenta', async () => {
    // Arrange
    const alumnosRepo = crearAlumnosMemoria([
      { id: 'alumna-1', nombreCompleto: 'Ana', sexo: 'F', activo: true },
      { id: 'alumna-2', nombreCompleto: 'Bea', sexo: 'F', activo: true },
    ]);
    const movimientosRepo = crearMovimientosMemoria();
    await movimientosRepo.registrarMovimiento({
      id: 'movimiento-octubre',
      alumnoId: 'alumna-2',
      tipo: 'egreso',
      fecha: '2026-10-31',
    });

    // Act
    const parte = await generarParteMensual({
      alumnosRepo,
      movimientosRepo,
      anio: 2026,
      mes: 11,
      inicial: { F: 2, M: 0 },
    });

    // Assert
    expect(parte.final.F).toBe(2);
  });

  it('generarParteMensual_finalDistintoDeLaMatricula_cuadraEsFalse', async () => {
    // Arrange
    const alumnosRepo = crearAlumnosMemoria([
      { id: 'alumna-1', nombreCompleto: 'Ana', sexo: 'F', activo: true },
      { id: 'alumna-2', nombreCompleto: 'Bea', sexo: 'F', activo: true },
    ]);
    const movimientosRepo = crearMovimientosMemoria();

    // Act
    const parte = await generarParteMensual({
      alumnosRepo,
      movimientosRepo,
      anio: 2026,
      mes: 11,
      inicial: { F: 1, M: 0 },
    });

    // Assert
    expect(parte.cuadra).toBe(false);
  });

  it('generarParteMensual_finalIgualALaMatricula_cuadraEsTrue', async () => {
    // Arrange
    const alumnosRepo = crearAlumnosMemoria([
      { id: 'alumna-1', nombreCompleto: 'Ana', sexo: 'F', activo: true },
      { id: 'alumna-2', nombreCompleto: 'Bea', sexo: 'F', activo: true },
    ]);
    const movimientosRepo = crearMovimientosMemoria();

    // Act
    const parte = await generarParteMensual({
      alumnosRepo,
      movimientosRepo,
      anio: 2026,
      mes: 11,
      inicial: { F: 2, M: 0 },
    });

    // Assert
    expect(parte.cuadra).toBe(true);
  });
});