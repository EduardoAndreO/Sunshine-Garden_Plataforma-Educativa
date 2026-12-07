// Lógica del runner de migraciones (§5 del plan). No sabe de archivos ni de variables de entorno:
// recibe un cliente con query(sql, params) y los archivos ya leídos. Así se prueba sin una base real
// y el mismo código corre contra el PostgreSQL del CI, Supabase u otro servidor.
import { createHash } from 'node:crypto';

const PATRON_MIGRACION = /^\d{4}_[a-z0-9_]+\.sql$/i;

const SQL_CREAR_CONTROL = `
  CREATE TABLE IF NOT EXISTS schema_migrations (
    nombre      text PRIMARY KEY,
    checksum    text NOT NULL,
    aplicada_en timestamptz NOT NULL DEFAULT now()
  )`;
const SQL_LEER_APLICADAS = 'SELECT nombre, checksum FROM schema_migrations ORDER BY nombre';
const SQL_REGISTRAR = 'INSERT INTO schema_migrations (nombre, checksum) VALUES ($1, $2)';

export class ErrorMigracion extends Error {
  constructor(mensaje, opciones) {
    super(mensaje, opciones);
    this.name = 'ErrorMigracion';
  }
}

// El checksum ignora CRLF/LF y el BOM: el mismo archivo editado en Windows y aplicado en Linux (CI)
// no debe parecer "alterado".
export function calcularChecksum(sql) {
  const normalizado = sql.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  return createHash('sha256').update(normalizado).digest('hex');
}

export function filtrarMigraciones(nombres) {
  return nombres.filter((nombre) => PATRON_MIGRACION.test(nombre)).sort();
}

export function planificarMigraciones(archivos, aplicadas) {
  const checksumAplicado = new Map(aplicadas.map((a) => [a.nombre, a.checksum]));
  const ultimaAplicada = aplicadas.map((a) => a.nombre).sort().at(-1) ?? '';

  const pendientes = archivos.filter((a) => !checksumAplicado.has(a.nombre));
  const alteradas = archivos
    .filter((a) => checksumAplicado.has(a.nombre) && checksumAplicado.get(a.nombre) !== a.checksum)
    .map((a) => a.nombre);
  const fueraDeOrden = pendientes.filter((a) => a.nombre < ultimaAplicada).map((a) => a.nombre);

  return { pendientes, alteradas, fueraDeOrden };
}

// Regla 13 de CLAUDE.md: una migración aplicada nunca se edita; el arreglo va en la siguiente.
// Por eso un checksum distinto detiene todo antes de ejecutar nada.
function validarPlan({ alteradas, fueraDeOrden }) {
  if (alteradas.length > 0) {
    throw new ErrorMigracion(
      `Migraciones ya aplicadas que cambiaron: ${alteradas.join(', ')}. ` +
        'No se editan: creá una migración nueva con el arreglo.',
    );
  }
  if (fueraDeOrden.length > 0) {
    throw new ErrorMigracion(
      `Migraciones fuera de orden (numeradas antes de la última aplicada): ${fueraDeOrden.join(', ')}. ` +
        'Renumerala después de la última.',
    );
  }
}

async function aplicarUna(cliente, archivo) {
  await cliente.query('BEGIN');
  try {
    await cliente.query(archivo.sql);
    await cliente.query(SQL_REGISTRAR, [archivo.nombre, archivo.checksum]);
    await cliente.query('COMMIT');
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw new ErrorMigracion(`Falló ${archivo.nombre}: ${error.message}`, { cause: error });
  }
}

export async function aplicarMigraciones({ cliente, archivos, log = () => {} }) {
  await cliente.query(SQL_CREAR_CONTROL);
  const { rows: aplicadas } = await cliente.query(SQL_LEER_APLICADAS);

  const plan = planificarMigraciones(archivos, aplicadas);
  validarPlan(plan);

  for (const archivo of plan.pendientes) {
    await aplicarUna(cliente, archivo);
    log(`aplicada ${archivo.nombre}`);
  }

  return {
    aplicadas: plan.pendientes.map((a) => a.nombre),
    omitidas: archivos.length - plan.pendientes.length,
  };
}
