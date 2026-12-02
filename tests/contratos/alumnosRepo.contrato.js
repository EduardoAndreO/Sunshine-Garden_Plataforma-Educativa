// Contrato del repositorio de alumnos (regla 2 de CLAUDE.md): las versiones Memoria y Supabase cumplen
// EXACTAMENTE estos tests. Lo corre tests/unit con Memoria y tests/integration con Supabase cuando hay credenciales.
// crearRepo() debe devolver un repo vacío (o aislado) en cada llamada.
import { describe, it, expect, beforeEach } from 'vitest';

export const alumnoDePrueba = (cambios = {}) => ({
  id: 'aa000000-0000-4000-8000-000000000001',
  dni: '0599202000001',
  nombreCompleto: 'Ana Prueba Reyes',
  sexo: 'F',
  fechaNacimiento: '2020-03-14',
  grado: 'Tercer grado de prebásica',
  activo: true,
  ...cambios,
});

const ANA = alumnoDePrueba();
const BRUNO = alumnoDePrueba({
  id: 'aa000000-0000-4000-8000-000000000002',
  dni: '0599202000002',
  nombreCompleto: 'Bruno Prueba Castillo',
  sexo: 'M',
});
const CARLA_EGRESADA = alumnoDePrueba({
  id: 'aa000000-0000-4000-8000-000000000003',
  dni: '0599202000003',
  nombreCompleto: 'Carla Prueba Anariba',
  activo: false,
});

export function probarContratoAlumnosRepo(nombre, crearRepo) {
  describe(`contrato AlumnosRepo · ${nombre}`, () => {
    let repo;

    beforeEach(async () => {
      repo = await crearRepo();
      for (const alumno of [BRUNO, ANA, CARLA_EGRESADA]) await repo.guardar(alumno);
    });

    it('porId_existe_devuelveElAlumnoCompleto', async () => {
      expect(await repo.porId(ANA.id)).toEqual(ANA);
    });

    it('porId_noExiste_devuelveNull', async () => {
      expect(await repo.porId('aa000000-0000-4000-8000-0000000000ff')).toBeNull();
    });

    it('alumnosActivos_conUnaEgresada_soloLosActivosOrdenadosPorNombre', async () => {
      const activos = await repo.alumnosActivos();

      expect(activos.map((a) => a.nombreCompleto)).toEqual(['Ana Prueba Reyes', 'Bruno Prueba Castillo']);
    });

    it('porNombre_parteDelNombreSinMayusculas_loEncuentra', async () => {
      const encontrados = await repo.porNombre('prueba rey');

      expect(encontrados.map((a) => a.id)).toEqual([ANA.id]);
    });

    it('porNombre_incluyeEgresados_paraConsultarSuFicha', async () => {
      const encontrados = await repo.porNombre('anariba');

      expect(encontrados.map((a) => a.id)).toEqual([CARLA_EGRESADA.id]);
    });

    it('porNombre_textoVacioOEspacios_devuelveVacio', async () => {
      expect(await repo.porNombre('   ')).toEqual([]);
    });

    it('porNombre_comodinesDeSql_seBuscanComoTextoLiteral', async () => {
      expect(await repo.porNombre('%')).toEqual([]);
    });

    it('contarActivosPorSexo_ignoraEgresados', async () => {
      expect(await repo.contarActivosPorSexo()).toEqual({ F: 1, M: 1 });
    });

    it('guardar_mismoIdOtraVez_actualizaSinDuplicar', async () => {
      await repo.guardar({ ...ANA, grado: 'Primer grado' });

      expect((await repo.porId(ANA.id)).grado).toBe('Primer grado');
      expect(await repo.contarActivosPorSexo()).toEqual({ F: 1, M: 1 });
    });
  });
}
