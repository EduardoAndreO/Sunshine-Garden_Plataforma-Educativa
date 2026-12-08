// Contrato del repositorio de alumnos (regla 2 de CLAUDE.md): las versiones Memoria y Supabase cumplen
// EXACTAMENTE estos tests. Lo corre tests/unit con Memoria y tests/integration con Supabase cuando hay credenciales.
// Cada adaptador crea un repo vacío (o aislado) en su beforeEach y registra estos casos con it().
import { expect } from 'vitest';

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

// Deja el repo con los tres alumnos que suponen los casos. Se llama en el beforeEach de cada adaptador.
export async function sembrarAlumnosDelContrato(repo) {
  for (const alumno of [BRUNO, ANA, CARLA_EGRESADA]) await repo.guardar(alumno);
}

// Cada caso recibe un repo ya sembrado. Los archivos de test los registran con it() a la vista (S2187).
export const casosContratoAlumnosRepo = {
  porId_existe_devuelveElAlumnoCompleto: async (repo) => {
    expect(await repo.porId(ANA.id)).toEqual(ANA);
  },

  porId_noExiste_devuelveNull: async (repo) => {
    expect(await repo.porId('aa000000-0000-4000-8000-0000000000ff')).toBeNull();
  },

  alumnosActivos_conUnaEgresada_soloLosActivosOrdenadosPorNombre: async (repo) => {
    const activos = await repo.alumnosActivos();

    expect(activos.map((a) => a.nombreCompleto)).toEqual(['Ana Prueba Reyes', 'Bruno Prueba Castillo']);
  },

  porNombre_parteDelNombreSinMayusculas_loEncuentra: async (repo) => {
    const encontrados = await repo.porNombre('prueba rey');

    expect(encontrados.map((a) => a.id)).toEqual([ANA.id]);
  },

  porNombre_incluyeEgresados_paraConsultarSuFicha: async (repo) => {
    const encontrados = await repo.porNombre('anariba');

    expect(encontrados.map((a) => a.id)).toEqual([CARLA_EGRESADA.id]);
  },

  porNombre_textoVacioOEspacios_devuelveVacio: async (repo) => {
    expect(await repo.porNombre('   ')).toEqual([]);
  },

  porNombre_comodinesDeSql_seBuscanComoTextoLiteral: async (repo) => {
    expect(await repo.porNombre('%')).toEqual([]);
  },

  contarActivosPorSexo_ignoraEgresados: async (repo) => {
    expect(await repo.contarActivosPorSexo()).toEqual({ F: 1, M: 1 });
  },

  guardar_mismoIdOtraVez_actualizaSinDuplicar: async (repo) => {
    await repo.guardar({ ...ANA, grado: 'Primer grado' });

    expect((await repo.porId(ANA.id)).grado).toBe('Primer grado');
    expect(await repo.contarActivosPorSexo()).toEqual({ F: 1, M: 1 });
  },
};
