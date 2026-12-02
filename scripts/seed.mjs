#!/usr/bin/env node
// npm run db:seed:demo — siembra las usuarias demo y los datos FICTICIOS (migrations/seeds/*_demo.sql).
// SOLO contra el proyecto Supabase demo o una base de prueba, nunca contra producción (regla 6 de CLAUDE.md).
// La contraseña de las usuarias demo sale de DEMO_PASSWORD (.env), nunca del repo.
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { aplicarSemillas, filtrarSemillas } from './lib/semillas.js';
import { leerArchivosSql } from './lib/archivosSql.js';

const CARPETA_SEMILLAS = fileURLToPath(new URL('../migrations/seeds/', import.meta.url));

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('Falta DATABASE_URL. Copiá .env.example como .env o exportala en la terminal.');
    process.exit(1);
  }

  const semillas = await leerArchivosSql(CARPETA_SEMILLAS, (n) => filtrarSemillas(n, { incluirDemo: true }));
  const parametros = process.env.DEMO_PASSWORD ? { 'sunshine.demo_password': process.env.DEMO_PASSWORD } : {};
  const cliente = new pg.Client({ connectionString: url });
  await cliente.connect();
  try {
    const aplicadas = await aplicarSemillas({ cliente, archivos: semillas, parametros, log: console.log });
    console.log(`Listo: ${aplicadas.length} semillas aplicadas (base + demo).`);
  } finally {
    await cliente.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
