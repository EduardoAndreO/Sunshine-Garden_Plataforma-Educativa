// Cookie sg_token: copia del token para que el middleware del borde decida antes de servir /admin (regla 7).
// Se inyecta un documento falso (frontera del navegador); no hace falta DOM real.
import { describe, it, expect } from 'vitest';
import {
  NOMBRE_COOKIE_SESION,
  borrarCookieSesion,
  guardarCookieSesion,
  leerCookie,
} from '../../../src/infrastructure/auth/cookieSesion.js';

const documentoFalso = (protocolo) => ({ cookie: '', location: { protocol: protocolo } });

describe('guardarCookieSesion', () => {
  it('guardarCookieSesion_enHttps_agregaSecure', () => {
    const documento = documentoFalso('https:');

    guardarCookieSesion('abc', 3600, documento);

    expect(documento.cookie).toBe(`${NOMBRE_COOKIE_SESION}=abc; Path=/; Max-Age=3600; SameSite=Lax; Secure`);
  });

  it('guardarCookieSesion_enHttpLocal_omiteSecure', () => {
    const documento = documentoFalso('http:');

    guardarCookieSesion('abc', 60, documento);

    expect(documento.cookie).not.toContain('Secure');
  });

  it('guardarCookieSesion_tokenConCaracteresEspeciales_loCodifica', () => {
    const documento = documentoFalso('https:');

    guardarCookieSesion('a b;c', 60, documento);

    expect(documento.cookie).toContain('sg_token=a%20b%3Bc;');
  });
});

describe('borrarCookieSesion', () => {
  it('borrarCookieSesion_siempre_vaciaLaCookieConMaxAgeCero', () => {
    const documento = documentoFalso('https:');

    borrarCookieSesion(documento);

    expect(documento.cookie).toBe(`${NOMBRE_COOKIE_SESION}=; Path=/; Max-Age=0; SameSite=Lax`);
  });
});

describe('leerCookie', () => {
  it('leerCookie_cabeceraNula_devuelveNull', () => {
    expect(leerCookie(null, 'sg_token')).toBeNull();
  });

  it('leerCookie_variasCookies_devuelveLaPedidaDecodificada', () => {
    expect(leerCookie('tema=oscuro; sg_token=a%20b; otra=1', 'sg_token')).toBe('a b');
  });

  it('leerCookie_valorConSignoIgual_loConservaEntero', () => {
    expect(leerCookie('sg_token=abc==', 'sg_token')).toBe('abc==');
  });

  it('leerCookie_cookieAusente_devuelveNull', () => {
    expect(leerCookie('tema=oscuro', 'sg_token')).toBeNull();
  });
});
