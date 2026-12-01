import { describe, it, expect } from 'vitest';
import { esDniValido, normalizarDni } from '../../../src/domain/dni.js';

// DNI hondureño: 13 dígitos DDMM-AAAA-NNNNN, guiones opcionales; DD = departamento 01–18 (§4 del plan).
// Todos los números de estos tests son inventados.

describe('normalizarDni', () => {
  it('normalizarDni_conGuiones_devuelve13DigitosSinGuiones', () => {
    expect(normalizarDni('0501-2019-00123')).toBe('0501201900123');
  });

  it('normalizarDni_sinGuiones_loDevuelveIgual', () => {
    expect(normalizarDni('0501201900123')).toBe('0501201900123');
  });

  it('normalizarDni_conEspaciosAlrededor_losQuita', () => {
    expect(normalizarDni('  0501-2019-00123 ')).toBe('0501201900123');
  });

  it('normalizarDni_textoInvalido_devuelveNull', () => {
    expect(normalizarDni('05O1-2019-00123')).toBeNull();
  });

  it('normalizarDni_nuloOIndefinido_devuelveNull', () => {
    expect(normalizarDni(null)).toBeNull();
    expect(normalizarDni(undefined)).toBeNull();
  });
});

describe('esDniValido', () => {
  it('esDniValido_departamento01_true', () => {
    expect(esDniValido('0101-2018-00001')).toBe(true);
  });

  it('esDniValido_departamento18_true', () => {
    expect(esDniValido('1801201800001')).toBe(true);
  });

  it('esDniValido_departamento00_false', () => {
    expect(esDniValido('0001-2018-00001')).toBe(false);
  });

  it('esDniValido_departamento19_false', () => {
    expect(esDniValido('1901-2018-00001')).toBe(false);
  });

  it('esDniValido_menosDe13Digitos_false', () => {
    expect(esDniValido('0501-2019-0012')).toBe(false);
  });

  it('esDniValido_masDe13Digitos_false', () => {
    expect(esDniValido('0501-2019-001234')).toBe(false);
  });

  it('esDniValido_conLetras_false', () => {
    expect(esDniValido('0501-20A9-00123')).toBe(false);
  });

  it('esDniValido_guionesEnPosicionIncorrecta_false', () => {
    expect(esDniValido('05012-019-00123')).toBe(false);
  });

  it('esDniValido_vacioONulo_false', () => {
    expect(esDniValido('')).toBe(false);
    expect(esDniValido(null)).toBe(false);
  });

  it('esDniValido_noEsTexto_false', () => {
    expect(esDniValido(501201900123)).toBe(false);
  });
});
