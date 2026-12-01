import { describe, it, expect } from 'vitest';
import { esFechaIsoValida, esFechaNacimientoValida, esFechaFutura } from '../../../src/domain/fechas.js';

const HOY = '2026-12-01';

describe('esFechaIsoValida', () => {
  it('esFechaIsoValida_fechaReal_true', () => {
    expect(esFechaIsoValida('2026-02-28')).toBe(true);
  });

  it('esFechaIsoValida_29DeFebreroBisiesto_true', () => {
    expect(esFechaIsoValida('2024-02-29')).toBe(true);
  });

  it('esFechaIsoValida_29DeFebreroNoBisiesto_false', () => {
    expect(esFechaIsoValida('2026-02-29')).toBe(false);
  });

  it('esFechaIsoValida_mes13_false', () => {
    expect(esFechaIsoValida('2026-13-01')).toBe(false);
  });

  it('esFechaIsoValida_dia31EnMesDe30_false', () => {
    expect(esFechaIsoValida('2026-04-31')).toBe(false);
  });

  it('esFechaIsoValida_formatoDiaMesAnio_false', () => {
    expect(esFechaIsoValida('01/12/2026')).toBe(false);
  });

  it('esFechaIsoValida_nuloOVacio_false', () => {
    expect(esFechaIsoValida(null)).toBe(false);
    expect(esFechaIsoValida('')).toBe(false);
  });
});

describe('esFechaFutura', () => {
  it('esFechaFutura_manana_true', () => {
    expect(esFechaFutura('2026-12-02', HOY)).toBe(true);
  });

  it('esFechaFutura_hoy_false', () => {
    expect(esFechaFutura(HOY, HOY)).toBe(false);
  });

  it('esFechaFutura_ayer_false', () => {
    expect(esFechaFutura('2026-11-30', HOY)).toBe(false);
  });
});

describe('esFechaNacimientoValida', () => {
  it('esFechaNacimientoValida_ninoDe5Anios_true', () => {
    expect(esFechaNacimientoValida('2021-06-15', HOY)).toBe(true);
  });

  it('esFechaNacimientoValida_fechaFutura_false', () => {
    expect(esFechaNacimientoValida('2027-01-01', HOY)).toBe(false);
  });

  it('esFechaNacimientoValida_fechaInexistente_false', () => {
    expect(esFechaNacimientoValida('2021-02-30', HOY)).toBe(false);
  });

  it('esFechaNacimientoValida_nula_false', () => {
    expect(esFechaNacimientoValida(null, HOY)).toBe(false);
  });
});
