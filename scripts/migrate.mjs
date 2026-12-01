#!/usr/bin/env node
// npm run db:migrate — aplica migrations/*.sql en orden contra DATABASE_URL (regla 4 de CLAUDE.md).
// Borde delgado: lee archivos y entorno; la lógica vive en scripts/lib/migrador.js (con tests).
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { aplicarMigraciones, calcularChecksum, filtrarMigraciones } from './lib/migrador.js';

const CARPETA_MIGRACIONES = fileURLToPath(new URL('../migrations/', import.meta.url));

async function leerArchivos(carpeta) {
  const nombres = filtrarMigraciones(await readdir(carpeta));
  return Promise.all(
    nombres.map(async (nombre) => {
      const sql = await readFile(join(carpeta, nombre), 'utf8');
      return { nombre, sql, checksum: calcularChecksum(sql) };
    }),
  );
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('Falta DATABASE_URL. Copiá .env.example como .env o exportala en la terminal.');
    process.exit(1);
  }

  const archivos = await leerArchivos(CARPETA_MIGRACIONES);
  const cliente = new pg.Client({ connectionString: url });
  await cliente.connect();
  try {
    const { aplicadas, omitidas } = await aplicarMigraciones({ cliente, archivos, log: console.log });
    console.log(`Listo: ${aplicadas.length} aplicadas, ${omitidas} ya estaban aplicadas.`);
  } finally {
    await cliente.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
