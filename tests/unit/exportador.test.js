import { describe, it, expect } from 'vitest';
import { construirExport } from '../../scripts/lib/exportador.js';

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
