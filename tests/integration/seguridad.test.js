// Integración: RLS por rol, auditoría por trigger y outbox de eventos contra un PostgreSQL real (migraciones 0004–0008).
// Usa DATABASE_URL_TEST, nunca la de producción. Cada test corre en una transacción que se deshace.
// Para que la RLS aplique, cada test cambia a un rol sin privilegios de superusuario (el superusuario la salta)
// y simula la sesión de Supabase fijando el "sub" del JWT, que es lo que lee auth.uid().
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { aplicarMigraciones, filtrarMigraciones } from '../../scripts/lib/migrador.js';
import { leerArchivosSql } from '../../scripts/lib/archivosSql.js';

const URL_PRUEBA = process.env.DATABASE_URL_TEST;
const CARPETA = fileURLToPath(new URL('../../migrations/', import.meta.url));
const ROL_APP = 'sunshine_app_prueba';
const ADMIN_ID = '11111111-0000-4000-8000-000000000001';
const EDITORA_ID = '11111111-0000-4000-8000-000000000002';
const ALUMNO_ID = '22222222-0000-4000-8000-000000000001';
const MOVIMIENTO_ID = '33333333-0000-4000-8000-000000000001';

async function codigoDeError(promesa) {
  try {
    await promesa;
    return null;
  } catch (error) {
    return error.code;
  }
}

describe.skipIf(!URL_PRUEBA)('seguridad, auditoría y eventos contra PostgreSQL', () => {
  let cliente;

  // Datos mínimos creados como superusuario, antes de pasar al rol de la app.
  async function prepararDatos() {
    await cliente.query(`CREATE ROLE ${ROL_APP} NOLOGIN`);
    await cliente.query(`GRANT USAGE ON SCHEMA auth TO ${ROL_APP}`);
    await cliente.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${ROL_APP}`);
    await cliente.query('INSERT INTO auth.users (id) VALUES ($1), ($2)', [ADMIN_ID, EDITORA_ID]);
    await cliente.query(
      "INSERT INTO perfiles (id, nombre_completo, rol) VALUES ($1, 'Admin Prueba', 'admin'), ($2, 'Editora Prueba', 'editora')",
      [ADMIN_ID, EDITORA_ID],
    );
    await cliente.query("INSERT INTO alumnos (id, nombre_completo, sexo) VALUES ($1, 'Alumna Prueba', 'F')", [ALUMNO_ID]);
  }

  async function entrarComo(usuarioId) {
    await cliente.query(`SET LOCAL ROLE ${ROL_APP}`);
    await cliente.query("SELECT set_config('request.jwt.claim.sub', $1, true)", [usuarioId ?? '']);
  }

  // Prepara, entra con la sesión indicada (null = sin sesión), corre fn y deshace todo.
  async function comoUsuaria(usuarioId, fn) {
    await cliente.query('BEGIN');
    try {
      await prepararDatos();
      await entrarComo(usuarioId);
      return await fn();
    } finally {
      await cliente.query('ROLLBACK');
    }
  }

  beforeAll(async () => {
    cliente = new pg.Client({ connectionString: URL_PRUEBA });
    await cliente.connect();
    await aplicarMigraciones({ cliente, archivos: await leerArchivosSql(CARPETA, filtrarMigraciones) });
  });

  afterAll(async () => {
    await cliente?.end();
  });

  it('rls_activoEnTodasLasTablasDePublic', async () => {
    const { rows } = await cliente.query(
      "SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind = 'r' AND NOT relrowsecurity",
    );

    expect(rows).toEqual([]);
  });

  it('alumnos_sinSesion_noVeNinguno', async () => {
    const { rowCount } = await comoUsuaria(null, () => cliente.query('SELECT * FROM alumnos'));

    expect(rowCount).toBe(0);
  });

  it('alumnos_editora_losLee', async () => {
    const { rowCount } = await comoUsuaria(EDITORA_ID, () => cliente.query('SELECT * FROM alumnos'));

    expect(rowCount).toBeGreaterThanOrEqual(1);
  });

  it('alumnos_editoraBorra_noBorraNada', async () => {
    const { rowCount } = await comoUsuaria(EDITORA_ID, () =>
      cliente.query('DELETE FROM alumnos WHERE id = $1', [ALUMNO_ID]),
    );

    expect(rowCount).toBe(0);
  });

  it('alumnos_adminBorra_loBorra', async () => {
    const { rowCount } = await comoUsuaria(ADMIN_ID, () =>
      cliente.query('DELETE FROM alumnos WHERE id = $1', [ALUMNO_ID]),
    );

    expect(rowCount).toBe(1);
  });

  it('alumnos_sinSesionInserta_rechazadoPorRls', async () => {
    const codigo = await comoUsuaria(null, () =>
      codigoDeError(cliente.query("INSERT INTO alumnos (nombre_completo, sexo) VALUES ('Intrusa', 'F')")),
    );

    expect(codigo).toBe('42501'); // insufficient_privilege: la política WITH CHECK lo rechaza
  });

  it('perfiles_editora_soloVeElSuyo', async () => {
    const { rows } = await comoUsuaria(EDITORA_ID, () => cliente.query('SELECT id FROM perfiles'));

    expect(rows.map((r) => r.id)).toEqual([EDITORA_ID]);
  });

  it('auditoria_editoraModificaAlumno_quedaRegistradoConSuId', async () => {
    const { rows } = await comoUsuaria(EDITORA_ID, async () => {
      await cliente.query("UPDATE alumnos SET grado = 'Tercer grado' WHERE id = $1", [ALUMNO_ID]);
      await cliente.query('RESET ROLE'); // la editora no puede leer auditoria; se verifica como dueño
      return cliente.query(
        "SELECT usuario_id, antes ->> 'grado' AS antes, despues ->> 'grado' AS despues FROM auditoria WHERE tabla = 'alumnos' AND operacion = 'UPDATE'",
      );
    });

    expect(rows).toEqual([{ usuario_id: EDITORA_ID, antes: null, despues: 'Tercer grado' }]);
  });

  it('auditoria_editoraLaLee_noVeNada', async () => {
    const { rowCount } = await comoUsuaria(EDITORA_ID, () => cliente.query('SELECT * FROM auditoria'));

    expect(rowCount).toBe(0);
  });

  it('auditoria_adminLaEdita_rechazadoPorRls', async () => {
    const codigo = await comoUsuaria(ADMIN_ID, () =>
      codigoDeError(cliente.query("INSERT INTO auditoria (tabla, operacion, despues) VALUES ('x', 'INSERT', '{}')")),
    );

    expect(codigo).toBe('42501');
  });

  it('registrarMovimiento_mismoIdDosVeces_unMovimientoYUnEvento', async () => {
    const resultado = await comoUsuaria(EDITORA_ID, async () => {
      const registrar = () =>
        cliente.query("SELECT registrar_movimiento($1, $2, 'egreso', '2026-11-30', 'Prueba') AS creado", [
          MOVIMIENTO_ID,
          ALUMNO_ID,
        ]);
      const primera = await registrar();
      const segunda = await registrar();
      await cliente.query('RESET ROLE');
      const eventos = await cliente.query("SELECT payload ->> 'id' AS id FROM eventos WHERE tipo = 'MovimientoRegistrado'");
      return { primera: primera.rows[0].creado, segunda: segunda.rows[0].creado, eventos: eventos.rows };
    });

    expect(resultado).toEqual({ primera: true, segunda: false, eventos: [{ id: MOVIMIENTO_ID }] });
  });

  it('registrarMovimiento_sinSesion_rechazadoPorRls', async () => {
    const codigo = await comoUsuaria(null, () =>
      codigoDeError(
        cliente.query("SELECT registrar_movimiento($1, $2, 'ingreso', '2026-11-30', null)", [MOVIMIENTO_ID, ALUMNO_ID]),
      ),
    );

    expect(codigo).toBe('42501');
  });

  it('eventos_estadoInvalido_loRechazaElCheck', async () => {
    const codigo = await comoUsuaria(ADMIN_ID, () =>
      codigoDeError(cliente.query("INSERT INTO eventos (tipo, estado) VALUES ('Prueba', 'perdido')")),
    );

    expect(codigo).toBe('23514');
  });
});
