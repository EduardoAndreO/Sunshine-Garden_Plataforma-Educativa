// Caso de uso de la pantalla del parte (entregable 15): busca el inicial en el parte cerrado del mes anterior
// y arma el parte con sus movimientos. Repos de memoria: solo se mockea la frontera (regla 9).
import { describe, it, expect } from 'vitest';
import { consultarParteDelMes } from '../../../src/application/consultarParteDelMes.js';
import { crearAlumnosMemoria } from '../../../src/infrastructure/repos/alumnosMemoria.js';
import { crearMovimientosMemoria } from '../../../src/infrastructure/repos/movimientosMemoria.js';
import { crearPartesMensualesMemoria } from '../../../src/infrastructure/repos/partesMensualesMemoria.js';

const OCTUBRE_CERRADO = { anio: 2026, mes: 10, final: { F: 1, M: 0 }, cerrado: true };

async function prepararNoviembre() {
  const alumnosRepo = crearAlumnosMemoria([
    { id: 'alumna-1', nombreCompleto: 'Ana Demo', sexo: 'F', activo: true },
    { id: 'alumno-1', nombreCompleto: 'Beto Demo', sexo: 'M', activo: true },
  ]);
  const movimientosRepo = crearMovimientosMemoria();
  await movimientosRepo.registrarMovimiento({ id: 'mov-1', alumnoId: 'alumno-1', tipo: 'ingreso', fecha: '2026-11-03' });
  return { alumnosRepo, movimientosRepo };
}

describe('consultarParteDelMes', () => {
  it('consultarParteDelMes_mesAnteriorCerrado_usaSuFinalComoInicialYCuadra', async () => {
    const repos = await prepararNoviembre();
    const partesRepo = crearPartesMensualesMemoria([OCTUBRE_CERRADO]);

    const resultado = await consultarParteDelMes({ ...repos, partesRepo, anio: 2026, mes: 11 });

    expect(resultado.parte.inicial).toEqual({ F: 1, M: 0 });
    expect(resultado.parte.final).toEqual({ F: 1, M: 1 });
    expect(resultado.parte.cuadra).toBe(true);
  });

  it('consultarParteDelMes_conMovimientos_losDevuelveConNombreYSexoDelAlumno', async () => {
    const repos = await prepararNoviembre();
    const partesRepo = crearPartesMensualesMemoria([OCTUBRE_CERRADO]);

    const resultado = await consultarParteDelMes({ ...repos, partesRepo, anio: 2026, mes: 11 });

    expect(resultado.parte.movimientos).toEqual([
      expect.objectContaining({ tipo: 'ingreso', fecha: '2026-11-03', nombreCompleto: 'Beto Demo', sexo: 'M' }),
    ]);
  });

  it('consultarParteDelMes_mesAnteriorSinCerrar_avisaQueFaltaElInicialSinCalcular', async () => {
    const repos = await prepararNoviembre();
    const partesRepo = crearPartesMensualesMemoria([]);

    const resultado = await consultarParteDelMes({ ...repos, partesRepo, anio: 2026, mes: 11 });

    expect(resultado).toEqual({ parte: null, faltaCerrar: { anio: 2026, mes: 10 } });
  });
});
