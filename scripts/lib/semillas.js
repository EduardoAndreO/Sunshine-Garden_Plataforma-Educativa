// Lógica del runner de semillas (§5 del plan). Igual que el migrador: recibe un cliente con query(sql, params)
// y los archivos ya leídos, así se prueba sin base real.
// Las semillas no se registran en schema_migrations: cada una es idempotente (ids fijos + ON CONFLICT DO NOTHING),
// así que se pueden correr todas las veces que haga falta.

const PATRON_SEMILLA = /^\d{4}_[a-z0-9_]+\.sql$/i;
// "_demo" como palabra final del nombre: 0002_admin_demo.sql sí, 0004_demografia.sql no.
const PATRON_DEMO = /_demo\.sql$/i;

// Regla 6 de CLAUDE.md: el admin demo y los datos ficticios solo existen en el entorno demo,
// nunca en producción. Por eso se separan por nombre y solo entran con incluirDemo.
export function esSemillaDemo(nombre) {
  return PATRON_DEMO.test(nombre);
}

export function filtrarSemillas(nombres, { incluirDemo }) {
  return nombres
    .filter((nombre) => PATRON_SEMILLA.test(nombre))
    .filter((nombre) => incluirDemo || !esSemillaDemo(nombre))
    .sort();
}

// set_config(..., true) vale solo dentro de la transacción: el parámetro (p. ej. la contraseña demo,
// que viene del entorno y no del repo) desaparece al terminar el archivo.
async function fijarParametros(cliente, parametros) {
  for (const [nombre, valor] of Object.entries(parametros)) {
    await cliente.query('SELECT set_config($1, $2, true)', [nombre, valor]);
  }
}

async function aplicarUna(cliente, archivo, parametros) {
  await cliente.query('BEGIN');
  try {
    await fijarParametros(cliente, parametros);
    await cliente.query(archivo.sql);
    await cliente.query('COMMIT');
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw new Error(`Falló la semilla ${archivo.nombre}: ${error.message}`, { cause: error });
  }
}

export async function aplicarSemillas({ cliente, archivos, parametros = {}, log = () => {} }) {
  for (const archivo of archivos) {
    await aplicarUna(cliente, archivo, parametros);
    log(`semilla ${archivo.nombre}`);
  }
  return archivos.map((a) => a.nombre);
}
