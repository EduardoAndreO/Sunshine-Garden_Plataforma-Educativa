import { describe, it, expect } from 'vitest';
import { crearMovimiento, TIPOS_MOVIMIENTO, ErrorValidacion } from '../../../src/domain/movimiento.js';

const HOY = '2026-12-01';
const ID = '3f0c7a52-9a4e-4d43-9a57-6f1b1c2d3e4f';
const ALUMNO = '8b6d2c1e-1f2a-4b3c-8d4e-5f6a7b8c9d0e';

const datosValidos = (cambios = {}) => ({
  id: ID,
  alumnoId: ALUMNO,
  tipo: 'egreso',
  fecha: '2026-11-30',
  motivo: 'Cambio de domicilio',
  ...cambios,
});

describe('crearMovimiento', () => {
  it('crearMovimiento_datosValidos_devuelveMovimientoConLosMismosDatos', () => {
    const movimiento = crearMovimiento(datosValidos(), HOY);

    expect(movimiento).toEqual(datosValidos());
  });

  it('crearMovimiento_datosValidos_devuelveObjetoInmutable', () => {
    const movimiento = crearMovimiento(datosValidos(), HOY);

    expect(Object.isFrozen(movimiento)).toBe(true);
  });

  it('crearMovimiento_losTresTipos_sonAceptados', () => {
    expect(TIPOS_MOVIMIENTO).toEqual(['ingreso', 'egreso', 'traslado']);
    for (const tipo of TIPOS_MOVIMIENTO) {
      expect(crearMovimiento(datosValidos({ tipo }), HOY).tipo).toBe(tipo);
    }
  });

  it('crearMovimiento_sinMotivo_loGuardaComoNull', () => {
    expect(crearMovimiento(datosValidos({ motivo: undefined }), HOY).motivo).toBeNull();
  });

  it('crearMovimiento_motivoConEspacios_loRecorta', () => {
    expect(crearMovimiento(datosValidos({ motivo: '  Traslado a otra escuela  ' }), HOY).motivo).toBe(
      'Traslado a otra escuela',
    );
  });

  it('crearMovimiento_motivoSoloEspacios_loGuardaComoNull', () => {
    expect(crearMovimiento(datosValidos({ motivo: '   ' }), HOY).motivo).toBeNull();
  });

  it('crearMovimiento_tipoDesconocido_lanzaErrorEnTipo', () => {
    expect(() => crearMovimiento(datosValidos({ tipo: 'baja' }), HOY)).toThrow(
      expect.objectContaining({ name: 'ErrorValidacion', campo: 'tipo' }),
    );
  });

  it('crearMovimiento_idQueNoEsUuid_lanzaErrorEnId', () => {
    expect(() => crearMovimiento(datosValidos({ id: '123' }), HOY)).toThrow(
      expect.objectContaining({ campo: 'id' }),
    );
  });

  it('crearMovimiento_sinId_lanzaErrorEnId', () => {
    // La idempotencia depende de que el cliente genere el id (regla 5): sin id no se acepta.
    expect(() => crearMovimiento(datosValidos({ id: undefined }), HOY)).toThrow(
      expect.objectContaining({ campo: 'id' }),
    );
  });

  it('crearMovimiento_alumnoIdInvalido_lanzaErrorEnAlumnoId', () => {
    expect(() => crearMovimiento(datosValidos({ alumnoId: '' }), HOY)).toThrow(
      expect.objectContaining({ campo: 'alumnoId' }),
    );
  });

  it('crearMovimiento_fechaInexistente_lanzaErrorEnFecha', () => {
    expect(() => crearMovimiento(datosValidos({ fecha: '2026-02-30' }), HOY)).toThrow(
      expect.objectContaining({ campo: 'fecha' }),
    );
  });

  it('crearMovimiento_fechaFutura_lanzaErrorEnFecha', () => {
    expect(() => crearMovimiento(datosValidos({ fecha: '2026-12-02' }), HOY)).toThrow(
      expect.objectContaining({ campo: 'fecha' }),
    );
  });

  it('crearMovimiento_fechaDeHoy_esAceptada', () => {
    expect(crearMovimiento(datosValidos({ fecha: HOY }), HOY).fecha).toBe(HOY);
  });

  it('crearMovimiento_error_esInstanciaDeErrorValidacion', () => {
    expect(() => crearMovimiento(datosValidos({ tipo: null }), HOY)).toThrow(ErrorValidacion);
  });
});
