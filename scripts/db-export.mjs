#!/usr/bin/env node
// npm run db:export — genera docs/db-export.json (entregable 9) leyendo el catálogo de la base de DATABASE_URL.
// Solo consulta esquema y conteos (count(*)); nunca lee el contenido de una fila (regla 6).
// Borde delgado: las consultas viven aquí; el armado del JSON, en scripts/lib/exportador.js (con tests).
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { construirExport, verificarMinimos } from './lib/exportador.js';

const ARCHIVO_SALIDA = fileURLToPath(new URL('../docs/db-export.json', import.meta.url));

const SQL_TABLAS = `
  SELECT relname AS tabla, relrowsecurity AS rls
  FROM pg_class
  WHERE relnamespace = 'public'::regnamespace AND relkind = 'r'
  ORDER BY relname`;

const SQL_COLUMNAS = `
  SELECT table_name AS tabla, column_name AS columna, data_type AS tipo, is_nullable = 'YES' AS nulo
  FROM information_schema.columns
  WHERE table_schema = 'public'
  ORDER BY table_name, ordinal_position`;

const SQL_LLAVES_PRIMARIAS = `
  SELECT cl.relname AS tabla, a.attname AS columna
  FROM pg_index i
  JOIN pg_class cl ON cl.oid = i.indrelid
  JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY (i.indkey)
  WHERE i.indisprimary AND cl.relnamespace = 'public'::regnamespace`;

const SQL_INDICES = `
  SELECT tablename AS tabla, indexname AS nombre, indexdef AS definicion
  FROM pg_indexes
  WHERE schemaname = 'public'`;

// Una fila por columna de cada FK; si la tabla referida no está en public (auth.users) se antepone el esquema.
const SQL_RELACIONES = `
  SELECT cl.relname AS tabla,
         a.attname AS columna,
         CASE WHEN rn.nspname = 'public' THEN rcl.relname ELSE rn.nspname || '.' || rcl.relname END AS "tablaReferida",
         ra.attname AS "columnaReferida"
  FROM pg_constraint c
  JOIN pg_class cl ON cl.oid = c.conrelid
  JOIN pg_class rcl ON rcl.oid = c.confrelid
  JOIN pg_namespace rn ON rn.oid = rcl.relnamespace
  CROSS JOIN LATERAL unnest(c.conkey, c.confkey) AS k (columna, referida)
  JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = k.columna
  JOIN pg_attribute ra ON ra.attrelid = c.confrelid AND ra.attnum = k.referida
  WHERE c.contype = 'f' AND cl.relnamespace = 'public'::regnamespace
  ORDER BY cl.relname, a.attname`;

const SQL_POLITICAS = `
  SELECT tablename AS tabla, policyname AS nombre, cmd AS operacion
  FROM pg_policies
  WHERE schemaname = 'public'`;

async function contarFilas(cliente, tablas) {
  const conteos = {};
  for (const { tabla } of tablas) {
    const { rows } = await cliente.query(`SELECT count(*)::int AS filas FROM public."${tabla.replaceAll('"', '""')}"`);
    conteos[tabla] = rows[0].filas;
  }
  return conteos;
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('Falta DATABASE_URL. Copiá .env.example como .env o exportala en la terminal.');
    process.exit(1);
  }

  const cliente = new pg.Client({ connectionString: url });
  await cliente.connect();
  try {
    const consultar = async (sql) => (await cliente.query(sql)).rows;
    const tablas = await consultar(SQL_TABLAS);
    const version = (await consultar("SELECT current_setting('server_version') AS v"))[0].v;

    const exportado = construirExport({
      generadoAt: new Date().toISOString(),
      motor: `PostgreSQL ${version.split(' ')[0]}`,
      tablas,
      columnas: await consultar(SQL_COLUMNAS),
      llavesPrimarias: await consultar(SQL_LLAVES_PRIMARIAS),
      indices: await consultar(SQL_INDICES),
      relaciones: await consultar(SQL_RELACIONES),
      politicas: await consultar(SQL_POLITICAS),
      conteos: await contarFilas(cliente, tablas),
    });

    await writeFile(ARCHIVO_SALIDA, `${JSON.stringify(exportado, null, 2)}\n`, 'utf8');
    console.log(`Listo: ${exportado.tablas.length} tablas en docs/db-export.json`);

    const faltantes = verificarMinimos(exportado);
    for (const faltante of faltantes) console.error(`No cumple el entregable 9: ${faltante}`);
    if (faltantes.length > 0) process.exitCode = 1;
  } finally {
    await cliente.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
