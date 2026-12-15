// Adaptadores Supabase con un cliente falso (se mockea la frontera, regla 9). Verifican lo que el contrato no
// puede ver sin red: que se traduzcan las columnas snake_case, que se escapen los comodines y que un error de
// Supabase llegue como ErrorPersistencia y nunca como {data, error}. El contrato completo contra Supabase real
// corre en tests/integration/reposSupabase.test.js cuando hay credenciales de prueba.
import { describe, it, expect } from 'vitest';
import { crearAlumnosSupabase } from '../../../src/infrastructure/repos/alumnosSupabase.js';
import { crearMovimientosSupabase } from '../../../src/infrastructure/repos/movimientosSupabase.js';
import { crearPartesMensualesSupabase } from '../../../src/infrastructure/repos/partesMensualesSupabase.js';
import { ErrorPersistencia } from '../../../src/application/errores.js';

// Imita el query builder de supabase-js: cada método encadenable se anota y el await devuelve la respuesta.
function crearSupabaseFalso(respuesta = { data: [], error: null }) {
  const llamadas = [];
  const builder = new Proxy(
    {},
    {
      get(_, metodo) {
        if (metodo === 'then') return (resolver) => resolver(respuesta);
        return (...args) => {
          llamadas.push([metodo, ...args]);
          return builder;
        };
      },
    },
  );
  return {
    llamadas,
    from(tabla) {
      llamadas.push(['from', tabla]);
      return builder;
    },
    async rpc(nombre, params) {
      llamadas.push(['rpc', nombre, params]);
      return respuesta;
    },
  };
}

const FILA_ALUMNO = {
  id: 'aa000000-0000-4000-8000-000000000001',
  dni: '0599202000001',
  nombre_completo: 'Ana Prueba Reyes',
  sexo: 'F',
  fecha_nacimiento: '2020-03-14',
  grado: 'Tercer grado de prebásica',
  activo: true,
};

const ERROR_SUPABASE = { data: null, error: { message: 'JWT expired', code: 'PGRST301' } };

describe('alumnosSupabase', () => {
  it('alumnosActivos_filaSnakeCase_devuelveAlumnoDelDominio', async () => {
    const cliente = crearSupabaseFalso({ data: [FILA_ALUMNO], error: null });

    const [alumno] = await crearAlumnosSupabase(cliente).alumnosActivos();

    expect(alumno).toEqual({
      id: FILA_ALUMNO.id,
      dni: '0599202000001',
      nombreCompleto: 'Ana Prueba Reyes',
      sexo: 'F',
      fechaNacimiento: '2020-03-14',
      grado: 'Tercer grado de prebásica',
      activo: true,
    });
  });

  it('alumnosActivos_filtraActivosYOrdenaPorNombre', async () => {
    const cliente = crearSupabaseFalso();

    await crearAlumnosSupabase(cliente).alumnosActivos();

    expect(cliente.llamadas).toContainEqual(['eq', 'activo', true]);
    expect(cliente.llamadas).toContainEqual(['order', 'nombre_completo']);
  });

  it('porNombre_comodines_losEscapaAntesDelIlike', async () => {
    const cliente = crearSupabaseFalso();

    await crearAlumnosSupabase(cliente).porNombre(' 50%_a ');

    expect(cliente.llamadas).toContainEqual(['ilike', 'nombre_completo', '%50\\%\\_a%']);
  });

  it('porNombre_textoVacio_noConsultaLaBase', async () => {
    const cliente = crearSupabaseFalso();

    expect(await crearAlumnosSupabase(cliente).porNombre('  ')).toEqual([]);
    expect(cliente.llamadas).toEqual([]);
  });

  it('porId_sinFila_devuelveNull', async () => {
    const cliente = crearSupabaseFalso({ data: null, error: null });

    expect(await crearAlumnosSupabase(cliente).porId(FILA_ALUMNO.id)).toBeNull();
  });

  it('guardar_alumnoDelDominio_haceUpsertConColumnasSnakeCase', async () => {
    const cliente = crearSupabaseFalso({ data: null, error: null });

    await crearAlumnosSupabase(cliente).guardar({
      id: FILA_ALUMNO.id,
      dni: null,
      nombreCompleto: 'Ana Prueba Reyes',
      sexo: 'F',
      fechaNacimiento: null,
      grado: null,
      activo: true,
    });

    expect(cliente.llamadas).toContainEqual([
      'upsert',
      { ...FILA_ALUMNO, dni: null, fecha_nacimiento: null, grado: null },
    ]);
  });

  it('contarActivosPorSexo_usaElConteoDeLaRespuesta', async () => {
    const cliente = crearSupabaseFalso({ data: null, error: null, count: 4 });

    expect(await crearAlumnosSupabase(cliente).contarActivosPorSexo()).toEqual({ F: 4, M: 4 });
  });

  it('cualquierConsulta_errorDeSupabase_lanzaErrorPersistencia', async () => {
    const repo = crearAlumnosSupabase(crearSupabaseFalso(ERROR_SUPABASE));

    await expect(repo.alumnosActivos()).rejects.toBeInstanceOf(ErrorPersistencia);
  });
});

describe('movimientosSupabase', () => {
  const MOVIMIENTO = {
    id: 'bb000000-0000-4000-8000-000000000001',
    alumnoId: 'aa000000-0000-4000-8000-000000000001',
    tipo: 'egreso',
    fecha: '2026-11-20',
    motivo: null,
  };

  it('registrarMovimiento_llamaAlProductorConElIdDelCliente', async () => {
    const cliente = crearSupabaseFalso({ data: true, error: null });

    const resultado = await crearMovimientosSupabase(cliente).registrarMovimiento(MOVIMIENTO);

    expect(resultado).toEqual({ creado: true });
    expect(cliente.llamadas).toEqual([
      [
        'rpc',
        'registrar_movimiento',
        { p_id: MOVIMIENTO.id, p_alumno_id: MOVIMIENTO.alumnoId, p_tipo: 'egreso', p_fecha: '2026-11-20', p_motivo: null },
      ],
    ]);
  });

  it('registrarMovimiento_yaExistia_devuelveCreadoFalse', async () => {
    const cliente = crearSupabaseFalso({ data: false, error: null });

    expect(await crearMovimientosSupabase(cliente).registrarMovimiento(MOVIMIENTO)).toEqual({ creado: false });
  });

  it('registrarMovimiento_errorDeSupabase_lanzaErrorPersistencia', async () => {
    const repo = crearMovimientosSupabase(crearSupabaseFalso(ERROR_SUPABASE));

    await expect(repo.registrarMovimiento(MOVIMIENTO)).rejects.toThrow(ErrorPersistencia);
  });

  it('delMes_diciembre_filtraHastaElPrimeroDeEnero', async () => {
    const cliente = crearSupabaseFalso();

    await crearMovimientosSupabase(cliente).delMes(2026, 12);

    expect(cliente.llamadas).toContainEqual(['gte', 'fecha', '2026-12-01']);
    expect(cliente.llamadas).toContainEqual(['lt', 'fecha', '2027-01-01']);
  });

  it('deAlumno_filaSnakeCase_devuelveMovimientoDelDominio', async () => {
    const fila = { id: MOVIMIENTO.id, alumno_id: MOVIMIENTO.alumnoId, tipo: 'egreso', fecha: '2026-11-20', motivo: null };
    const cliente = crearSupabaseFalso({ data: [fila], error: null });

    expect(await crearMovimientosSupabase(cliente).deAlumno(MOVIMIENTO.alumnoId)).toEqual([MOVIMIENTO]);
  });
});

describe('PartesMensualesSupabase', () => {
  it('finalCerrado_filaDeLaTabla_laTraduceAFinalPorSexo', async () => {
    const cliente = crearSupabaseFalso({ data: { final_f: 7, final_m: 5 }, error: null });

    const final = await crearPartesMensualesSupabase(cliente).finalCerrado(2026, 10);

    expect(final).toEqual({ F: 7, M: 5 });
    expect(cliente.llamadas).toContainEqual(['eq', 'cerrado', true]);
  });

  it('finalCerrado_errorDeSupabase_lanzaErrorPersistencia', async () => {
    const cliente = crearSupabaseFalso({ data: null, error: { message: 'sin red' } });

    await expect(crearPartesMensualesSupabase(cliente).finalCerrado(2026, 10)).rejects.toBeInstanceOf(ErrorPersistencia);
  });
});
