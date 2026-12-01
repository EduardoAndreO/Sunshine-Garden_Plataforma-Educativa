import { describe, it, expect } from 'vitest';
import {
  calcularChecksum,
  filtrarMigraciones,
  planificarMigraciones,
  aplicarMigraciones,
} from '../../scripts/lib/migrador.js';

// Cliente falso de PostgreSQL: registra cada consulta y devuelve las migraciones "ya aplicadas".
// Solo se mockea la frontera (la BD), como pide la regla 9.
function crearClienteFalso({ aplicadas = [], fallaEn = null } = {}) {
  const consultas = [];
  return {
    consultas,
    async query(sql, params) {
      consultas.push({ sql: sql.trim(), params });
      if (fallaEn && sql.includes(fallaEn)) throw new Error('error de sintaxis simulado');
      if (sql.includes('SELECT nombre, checksum FROM schema_migrations')) return { rows: aplicadas };
      return { rows: [] };
    },
  };
}

const archivo = (nombre, sql) => ({ nombre, sql, checksum: calcularChecksum(sql) });

describe('calcularChecksum', () => {
  it('calcularChecksum_mismoTexto_mismoHash', () => {
    expect(calcularChecksum('SELECT 1;')).toBe(calcularChecksum('SELECT 1;'));
  });

  it('calcularChecksum_finDeLineaWindows_mismoHashQueUnix', () => {
    expect(calcularChecksum('SELECT 1;\r\nSELECT 2;\r\n')).toBe(calcularChecksum('SELECT 1;\nSELECT 2;\n'));
  });

  it('calcularChecksum_conBOM_mismoHashQueSinBOM', () => {
    expect(calcularChecksum('﻿SELECT 1;')).toBe(calcularChecksum('SELECT 1;'));
  });

  it('calcularChecksum_textoDistinto_hashDistinto', () => {
    expect(calcularChecksum('SELECT 1;')).not.toBe(calcularChecksum('SELECT 2;'));
  });
});

describe('filtrarMigraciones', () => {
  it('filtrarMigraciones_desordenadas_devuelveOrdenNumerico', () => {
    expect(filtrarMigraciones(['0002_b.sql', '0000_a.sql', '0001_c.sql'])).toEqual([
      '0000_a.sql',
      '0001_c.sql',
      '0002_b.sql',
    ]);
  });

  it('filtrarMigraciones_archivosAjenos_losIgnora', () => {
    expect(filtrarMigraciones(['README.md', 'seeds', '0000_a.sql', 'notas.sql', '0001_b.SQL.bak'])).toEqual([
      '0000_a.sql',
    ]);
  });

  it('filtrarMigraciones_listaVacia_devuelveVacia', () => {
    expect(filtrarMigraciones([])).toEqual([]);
  });
});

describe('planificarMigraciones', () => {
  it('planificarMigraciones_baseVacia_todasPendientes', () => {
    const archivos = [archivo('0000_a.sql', 'A'), archivo('0001_b.sql', 'B')];

    const plan = planificarMigraciones(archivos, []);

    expect(plan.pendientes.map((a) => a.nombre)).toEqual(['0000_a.sql', '0001_b.sql']);
    expect(plan.alteradas).toEqual([]);
    expect(plan.fueraDeOrden).toEqual([]);
  });

  it('planificarMigraciones_todasAplicadas_ningunaPendiente', () => {
    const archivos = [archivo('0000_a.sql', 'A')];
    const aplicadas = [{ nombre: '0000_a.sql', checksum: calcularChecksum('A') }];

    expect(planificarMigraciones(archivos, aplicadas).pendientes).toEqual([]);
  });

  it('planificarMigraciones_archivoAplicadoEditado_loMarcaAlterado', () => {
    const archivos = [archivo('0000_a.sql', 'A editado')];
    const aplicadas = [{ nombre: '0000_a.sql', checksum: calcularChecksum('A') }];

    expect(planificarMigraciones(archivos, aplicadas).alteradas).toEqual(['0000_a.sql']);
  });

  it('planificarMigraciones_nuevaAnteriorALaUltimaAplicada_laMarcaFueraDeOrden', () => {
    const archivos = [archivo('0000_a.sql', 'A'), archivo('0001_b.sql', 'B'), archivo('0002_c.sql', 'C')];
    const aplicadas = [
      { nombre: '0000_a.sql', checksum: calcularChecksum('A') },
      { nombre: '0002_c.sql', checksum: calcularChecksum('C') },
    ];

    expect(planificarMigraciones(archivos, aplicadas).fueraDeOrden).toEqual(['0001_b.sql']);
  });
});

describe('aplicarMigraciones', () => {
  it('aplicarMigraciones_baseVacia_ejecutaCadaArchivoEnSuTransaccionYLoRegistra', async () => {
    const cliente = crearClienteFalso();
    const archivos = [archivo('0000_a.sql', 'CREATE TABLE a ();'), archivo('0001_b.sql', 'CREATE TABLE b ();')];

    const resultado = await aplicarMigraciones({ cliente, archivos });

    expect(resultado.aplicadas).toEqual(['0000_a.sql', '0001_b.sql']);
    const secuencia = cliente.consultas.map((c) => c.sql);
    const inicioA = secuencia.indexOf('BEGIN');
    expect(secuencia.slice(inicioA, inicioA + 4)).toEqual([
      'BEGIN',
      'CREATE TABLE a ();',
      'INSERT INTO schema_migrations (nombre, checksum) VALUES ($1, $2)',
      'COMMIT',
    ]);
  });

  it('aplicarMigraciones_creaLaTablaDeControlAntesDeLeerla', async () => {
    const cliente = crearClienteFalso();

    await aplicarMigraciones({ cliente, archivos: [] });

    expect(cliente.consultas[0].sql).toMatch(/^CREATE TABLE IF NOT EXISTS schema_migrations/);
  });

  it('aplicarMigraciones_segundaCorrida_noEjecutaNada', async () => {
    const archivos = [archivo('0000_a.sql', 'CREATE TABLE a ();')];
    const cliente = crearClienteFalso({ aplicadas: [{ nombre: '0000_a.sql', checksum: archivos[0].checksum }] });

    const resultado = await aplicarMigraciones({ cliente, archivos });

    expect(resultado.aplicadas).toEqual([]);
    expect(resultado.omitidas).toBe(1);
    expect(cliente.consultas.some((c) => c.sql === 'CREATE TABLE a ();')).toBe(false);
  });

  it('aplicarMigraciones_archivoAplicadoEditado_lanzaErrorSinEjecutarNada', async () => {
    const cliente = crearClienteFalso({ aplicadas: [{ nombre: '0000_a.sql', checksum: calcularChecksum('A') }] });
    const archivos = [archivo('0000_a.sql', 'A editado'), archivo('0001_b.sql', 'B')];

    await expect(aplicarMigraciones({ cliente, archivos })).rejects.toThrow(/0000_a\.sql/);
    expect(cliente.consultas.some((c) => c.sql === 'BEGIN')).toBe(false);
  });

  it('aplicarMigraciones_archivoFueraDeOrden_lanzaError', async () => {
    const cliente = crearClienteFalso({ aplicadas: [{ nombre: '0002_c.sql', checksum: calcularChecksum('C') }] });
    const archivos = [archivo('0001_b.sql', 'B'), archivo('0002_c.sql', 'C')];

    await expect(aplicarMigraciones({ cliente, archivos })).rejects.toThrow(/fuera de orden/i);
  });

  it('aplicarMigraciones_archivoConError_haceRollbackYNoRegistra', async () => {
    const cliente = crearClienteFalso({ fallaEn: 'ROTO' });
    const archivos = [archivo('0000_a.sql', 'CREATE TABLE a ();'), archivo('0001_b.sql', 'ROTO;')];

    await expect(aplicarMigraciones({ cliente, archivos })).rejects.toThrow(/0001_b\.sql/);

    const secuencia = cliente.consultas.map((c) => c.sql);
    expect(secuencia.at(-1)).toBe('ROLLBACK');
    const registradas = cliente.consultas.filter((c) => c.sql.startsWith('INSERT INTO schema_migrations'));
    expect(registradas.map((c) => c.params[0])).toEqual(['0000_a.sql']);
  });
});
