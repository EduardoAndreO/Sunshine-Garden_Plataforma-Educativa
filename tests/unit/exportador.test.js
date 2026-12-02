import { describe, it, expect } from 'vitest';
import { construirExport, verificarMinimos } from '../../scripts/lib/exportador.js';

// Filas como las devuelven las consultas al catálogo de PostgreSQL (scripts/db-export.mjs).
const catalogo = () => ({
  generadoAt: '2026-12-02T00:00:00.000Z',
  motor: 'PostgreSQL 16.15',
  tablas: [
    { tabla: 'movimientos', rls: true },
    { tabla: 'alumnos', rls: true },
    { tabla: 'schema_migrations', rls: true },
  ],
  columnas: [
    { tabla: 'alumnos', columna: 'id', tipo: 'uuid', nulo: false },
    { tabla: 'alumnos', columna: 'dni', tipo: 'text', nulo: true },
    { tabla: 'movimientos', columna: 'id', tipo: 'uuid', nulo: false },
    { tabla: 'movimientos', columna: 'alumno_id', tipo: 'uuid', nulo: false },
  ],
  llavesPrimarias: [
    { tabla: 'alumnos', columna: 'id' },
    { tabla: 'movimientos', columna: 'id' },
  ],
  indices: [
    { tabla: 'alumnos', nombre: 'alumnos_pkey', definicion: 'CREATE UNIQUE INDEX alumnos_pkey ON public.alumnos USING btree (id)' },
    { tabla: 'movimientos', nombre: 'movimientos_fecha_idx', definicion: 'CREATE INDEX movimientos_fecha_idx ON public.movimientos USING btree (fecha)' },
  ],
  relaciones: [
    { tabla: 'movimientos', columna: 'alumno_id', tablaReferida: 'alumnos', columnaReferida: 'id' },
  ],
  politicas: [
    { tabla: 'alumnos', nombre: 'alumnos_lectura', operacion: 'SELECT' },
    { tabla: 'alumnos', nombre: 'alumnos_baja', operacion: 'DELETE' },
  ],
  conteos: { alumnos: 13, movimientos: 2, schema_migrations: 9 },
});

describe('construirExport', () => {
  it('construirExport_cabecera_generadoAtYMotor', () => {
    const exportado = construirExport(catalogo());

    expect(exportado.generado_at).toBe('2026-12-02T00:00:00.000Z');
    expect(exportado.motor).toBe('PostgreSQL 16.15');
  });

  it('construirExport_tablas_ordenadasYSinLaTablaDeControl', () => {
    const exportado = construirExport(catalogo());

    expect(exportado.tablas.map((t) => t.nombre)).toEqual(['alumnos', 'movimientos']);
  });

  it('construirExport_columnas_marcaPkYNulo', () => {
    const [alumnos] = construirExport(catalogo()).tablas;

    expect(alumnos.columnas).toEqual([
      { nombre: 'id', tipo: 'uuid', pk: true, nulo: false },
      { nombre: 'dni', tipo: 'text', pk: false, nulo: true },
    ]);
  });

  it('construirExport_filas_soloElConteo', () => {
    const [alumnos, movimientos] = construirExport(catalogo()).tablas;

    expect([alumnos.filas, movimientos.filas]).toEqual([13, 2]);
  });

  it('construirExport_relaciones_deCadaTabla', () => {
    const [alumnos, movimientos] = construirExport(catalogo()).tablas;

    expect(alumnos.relaciones).toEqual([]);
    expect(movimientos.relaciones).toEqual([{ columna: 'alumno_id', tabla_referida: 'alumnos', columna_referida: 'id' }]);
  });

  it('construirExport_indices_conDefinicion', () => {
    const movimientos = construirExport(catalogo()).tablas[1];

    expect(movimientos.indices).toEqual([
      { nombre: 'movimientos_fecha_idx', definicion: 'CREATE INDEX movimientos_fecha_idx ON public.movimientos USING btree (fecha)' },
    ]);
  });

  it('construirExport_politicas_yBanderaRls', () => {
    const [alumnos, movimientos] = construirExport(catalogo()).tablas;

    expect(alumnos.rls).toBe(true);
    expect(alumnos.politicas_rls).toEqual([
      { nombre: 'alumnos_baja', operacion: 'DELETE' },
      { nombre: 'alumnos_lectura', operacion: 'SELECT' },
    ]);
    expect(movimientos.politicas_rls).toEqual([]);
  });

  it('construirExport_tablaSinConteo_filasCero', () => {
    const datos = catalogo();
    delete datos.conteos.movimientos;

    expect(construirExport(datos).tablas[1].filas).toBe(0);
  });
});

describe('verificarMinimos', () => {
  const tabla = (nombre, { pk = true, filas = 1, fk = 0, indices = 1, rls = true } = {}) => ({
    nombre,
    filas,
    rls,
    columnas: [{ nombre: 'id', tipo: 'uuid', pk, nulo: false }],
    indices: Array.from({ length: indices }, (_, i) => ({ nombre: `${nombre}_${i}`, definicion: '' })),
    relaciones: Array.from({ length: fk }, () => ({ columna: 'x', tabla_referida: 'y', columna_referida: 'id' })),
    politicas_rls: [],
  });
  const exportValido = () => ({
    tablas: [tabla('a', { fk: 1 }), tabla('b', { fk: 1 }), tabla('c'), tabla('d'), tabla('e')],
  });

  it('verificarMinimos_exportQueCumple_sinFaltantes', () => {
    expect(verificarMinimos(exportValido())).toEqual([]);
  });

  it('verificarMinimos_cuatroTablasConPk_loReporta', () => {
    const exportado = exportValido();
    exportado.tablas[4] = tabla('e', { pk: false });

    expect(verificarMinimos(exportado)).toEqual(['Se necesitan ≥5 tablas con PK y hay 4.']);
  });

  it('verificarMinimos_unaSolaFk_loReporta', () => {
    const exportado = exportValido();
    exportado.tablas[1] = tabla('b');

    expect(verificarMinimos(exportado)).toEqual(['Se necesitan ≥2 llaves foráneas y hay 1.']);
  });

  it('verificarMinimos_dosTablasConDatos_loReporta', () => {
    const exportado = { tablas: exportValido().tablas.map((t, i) => ({ ...t, filas: i < 2 ? 5 : 0 })) };

    expect(verificarMinimos(exportado)).toEqual(['Se necesitan ≥3 tablas con datos y hay 2.']);
  });

  it('verificarMinimos_sinIndicesNiRls_reportaAmbos', () => {
    const exportado = { tablas: exportValido().tablas.map((t) => ({ ...t, indices: [], rls: false })) };

    expect(verificarMinimos(exportado)).toEqual([
      'Se necesita ≥1 índice y hay 0.',
      'Se necesitan ≥2 tablas con RLS y hay 0.',
    ]);
  });
});
