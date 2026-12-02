// Lectura de archivos .sql compartida por migrate.mjs y seed.mjs (principio 4, DRY).
// Es borde (toca el disco): la lógica que decide qué aplicar vive en migrador.js y semillas.js.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { calcularChecksum } from './migrador.js';

export async function leerArchivosSql(carpeta, filtrar) {
  const nombres = filtrar(await readdir(carpeta));
  return Promise.all(
    nombres.map(async (nombre) => {
      const sql = await readFile(join(carpeta, nombre), 'utf8');
      return { nombre, sql, checksum: calcularChecksum(sql) };
    }),
  );
}
