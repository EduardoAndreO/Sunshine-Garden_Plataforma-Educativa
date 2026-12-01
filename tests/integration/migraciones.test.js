// Integración: migraciones contra un PostgreSQL real. Usa DATABASE_URL_TEST (nunca DATABASE_URL) para que
// un `npm test` local jamás toque la base de Supabase de producción. En el CI apunta al services: postgres.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { aplicarMigraciones, calcularChecksum, filtrarMigraciones } from '../../scripts/lib/migrador.js';

const URL_PRUEBA = process.env.DATABASE_URL_TEST;
const CARPETA = fileURLToPath(new URL('../../migrations/', import.meta.url));
const TABLAS_DEL_DOMINIO = [
  'actas',
  'alumno_encargado',
  'alumnos',
  'asistencia_docente',
  'bien_historial',
  'bienes',
  'cargos_gobierno',
  'encargados',
  'movimientos',
  'partes_mensuales',
  'perfiles',
];
const ALUMNO_ID = '00000000-0000-4000-8000-000000000001';
const MOVIMIENTO_ID = '00000000-0000-4000-8000-000000000002';

async function leerArchivos() {
  const nombres = filtrarMigraciones(await readdir(CARPETA));
  return Promise.all(
    nombres.map(async (nombre) => {
      const sql = await readFile(join(CARPETA, nombre), 'utf8');
      return { nombre, sql, checksum: calcularChecksum(sql) };
    }),
  );
}

// Corre fn dentro de una transacción que siempre se deshace: los tests no dejan datos en la base.
async function enTransaccionDescartable(cliente, fn) {
  await cliente.query('BEGIN');
  try {
    return await fn();
  } finally {
    await cliente.query('ROLLBACK');
  }
}

async function codigoDeError(promesa) {
  try {
    await promesa;
    return null;
  } catch (error) {
    return error.code;
  }
}

describe.skipIf(!URL_PRUEBA)('migraciones contra PostgreSQL', () => {
  let cliente;
  let archivos;

  beforeAll(async () => {
    cliente = new pg.Client({ connectionString: URL_PRUEBA });
    await cliente.connect();
    archivos = await leerArchivos();
    await aplicarMigraciones({ cliente, archivos });
  });

  afterAll(async () => {
    await cliente?.end();
  });

  it('migrar_otraVez_noAplicaNada', async () => {
    const resultado = await aplicarMigraciones({ cliente, archivos });

    expect(resultado.aplicadas).toEqual([]);
    expect(resultado.omitidas).toBe(archivos.length);
  });

  it('migrar_registraCadaArchivoEnSchemaMigrations', async () => {
    const { rows } = await cliente.query('SELECT nombre FROM schema_migrations ORDER BY nombre');

    expect(rows.map((r) => r.nombre)).toEqual(archivos.map((a) => a.nombre));
  });

  it('migrar_creaLasTablasDelDominio', async () => {
    const { rows } = await cliente.query(
      `SELECT table_name FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = ANY($1) ORDER BY table_name`,
      [TABLAS_DEL_DOMINIO],
    );

    expect(rows.map((r) => r.table_name)).toEqual(TABLAS_DEL_DOMINIO);
  });

  it('migrar_creaLlavesForaneas', async () => {
    const { rows } = await cliente.query(
      `SELECT count(*)::int AS total FROM information_schema.table_constraints
       WHERE table_schema = 'public' AND constraint_type = 'FOREIGN KEY'`,
    );

    expect(rows[0].total).toBeGreaterThanOrEqual(2);
  });

  it('migrar_creaElIndiceDeBusquedaPorNombre', async () => {
    const { rows } = await cliente.query(
      "SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'alumnos_nombre_trgm_idx'",
    );

    expect(rows).toHaveLength(1);
  });

  it('authUid_sinSesion_devuelveNull', async () => {
    const { rows } = await cliente.query('SELECT auth.uid() AS uid');

    expect(rows[0].uid).toBeNull();
  });

  it('alumnos_dniDeDepartamento00_loRechazaElCheck', async () => {
    const codigo = await enTransaccionDescartable(cliente, () =>
      codigoDeError(
        cliente.query("INSERT INTO alumnos (dni, nombre_completo, sexo) VALUES ('0001201800001', 'Prueba', 'F')"),
      ),
    );

    expect(codigo).toBe('23514'); // check_violation
  });

  it('movimientos_mismoIdDosVeces_laPkEvitaElDuplicado', async () => {
    const codigo = await enTransaccionDescartable(cliente, async () => {
      await cliente.query("INSERT INTO alumnos (id, nombre_completo, sexo) VALUES ($1, 'Prueba', 'M')", [ALUMNO_ID]);
      const insertar = () =>
        cliente.query("INSERT INTO movimientos (id, alumno_id, tipo, fecha) VALUES ($1, $2, 'egreso', '2026-11-30')", [
          MOVIMIENTO_ID,
          ALUMNO_ID,
        ]);
      await insertar();
      return codigoDeError(insertar());
    });

    expect(codigo).toBe('23505'); // unique_violation
  });

  it('movimientos_alumnoInexistente_laFkLoRechaza', async () => {
    const codigo = await enTransaccionDescartable(cliente, () =>
      codigoDeError(
        cliente.query("INSERT INTO movimientos (id, alumno_id, tipo, fecha) VALUES ($1, $2, 'ingreso', '2026-11-30')", [
          MOVIMIENTO_ID,
          ALUMNO_ID,
        ]),
      ),
    );

    expect(codigo).toBe('23503'); // foreign_key_violation
  });
});
