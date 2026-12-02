#!/usr/bin/env node
// npm run db:migrate — aplica migrations/*.sql en orden contra DATABASE_URL (regla 4 de CLAUDE.md)
// y después la semilla base (roles y configuración), que va en todos los entornos.
// Las semillas demo NO entran aquí: van con npm run db:seed:demo, solo en el entorno demo (regla 6).
// Borde delgado: lee archivos y entorno; la lógica vive en scripts/lib/ (con tests).
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { aplicarMigraciones, filtrarMigraciones } from './lib/migrador.js';
import { aplicarSemillas, filtrarSemillas } from './lib/semillas.js';
import { leerArchivosSql } from './lib/archivosSql.js';

const CARPETA_MIGRACIONES = fileURLToPath(new URL('../migrations/', import.meta.url));
const CARPETA_SEMILLAS = fileURLToPath(new URL('../migrations/seeds/', import.meta.url));

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('Falta DATABASE_URL. Copiá .env.example como .env o exportala en la terminal.');
    process.exit(1);
  }

  const migraciones = await leerArchivosSql(CARPETA_MIGRACIONES, filtrarMigraciones);
  const semillasBase = await leerArchivosSql(CARPETA_SEMILLAS, (n) => filtrarSemillas(n, { incluirDemo: false }));
  const cliente = new pg.Client({ connectionString: url });
  await cliente.connect();
  try {
    const { aplicadas, omitidas } = await aplicarMigraciones({ cliente, archivos: migraciones, log: console.log });
    console.log(`Listo: ${aplicadas.length} aplicadas, ${omitidas} ya estaban aplicadas.`);
    await aplicarSemillas({ cliente, archivos: semillasBase, log: console.log });
  } finally {
    await cliente.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
