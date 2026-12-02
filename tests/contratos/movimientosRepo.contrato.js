// Contrato del repositorio de movimientos (regla 2 de CLAUDE.md). Memoria y Supabase cumplen los mismos tests.
// crearRepo() recibe los ids de alumnos que ya existen (Supabase tiene FK; Memoria lo ignora).
import { describe, it, expect, beforeEach } from 'vitest';

export const ALUMNO_DEL_CONTRATO = 'aa000000-0000-4000-8000-000000000001';

const movimiento = (cambios = {}) => ({
  id: 'bb000000-0000-4000-8000-000000000001',
  alumnoId: ALUMNO_DEL_CONTRATO,
  tipo: 'egreso',
  fecha: '2026-11-20',
  motivo: 'Cambio de domicilio',
  ...cambios,
});

const EGRESO_NOV = movimiento();
const INGRESO_NOV = movimiento({ id: 'bb000000-0000-4000-8000-000000000002', tipo: 'ingreso', fecha: '2026-11-03', motivo: null });
const TRASLADO_DIC = movimiento({ id: 'bb000000-0000-4000-8000-000000000003', tipo: 'traslado', fecha: '2026-12-01' });
const INGRESO_OCT_ULTIMO_DIA = movimiento({ id: 'bb000000-0000-4000-8000-000000000004', tipo: 'ingreso', fecha: '2026-10-31' });

export function probarContratoMovimientosRepo(nombre, crearRepo) {
  describe(`contrato MovimientosRepo · ${nombre}`, () => {
    let repo;

    beforeEach(async () => {
      repo = await crearRepo();
    });

    it('registrarMovimiento_nuevo_devuelveCreadoTrue', async () => {
      expect(await repo.registrarMovimiento(EGRESO_NOV)).toEqual({ creado: true });
    });

    // Regla 5: el reintento (o la cola offline) manda el mismo id; no debe haber doble egreso en el parte.
    it('registrarMovimiento_mismoIdDosVeces_noDuplicaYAvisaQueYaExistia', async () => {
      await repo.registrarMovimiento(EGRESO_NOV);

      expect(await repo.registrarMovimiento(EGRESO_NOV)).toEqual({ creado: false });
      expect(await repo.deAlumno(ALUMNO_DEL_CONTRATO)).toHaveLength(1);
    });

    it('delMes_soloLosDeEseMesOrdenadosPorFecha', async () => {
      for (const m of [TRASLADO_DIC, EGRESO_NOV, INGRESO_OCT_ULTIMO_DIA, INGRESO_NOV]) await repo.registrarMovimiento(m);

      const noviembre = await repo.delMes(2026, 11);

      expect(noviembre).toEqual([INGRESO_NOV, EGRESO_NOV]);
    });

    it('delMes_sinMovimientos_devuelveVacio', async () => {
      expect(await repo.delMes(2026, 2)).toEqual([]);
    });

    it('delMes_diciembre_noSePasaAEneroDelOtroAnio', async () => {
      await repo.registrarMovimiento(TRASLADO_DIC);

      expect(await repo.delMes(2026, 12)).toEqual([TRASLADO_DIC]);
    });

    it('deAlumno_alumnoSinMovimientos_devuelveVacio', async () => {
      expect(await repo.deAlumno('aa000000-0000-4000-8000-0000000000ff')).toEqual([]);
    });
  });
}
