// Regresión del open redirect que marcó SonarCloud (S6105): el login solo vuelve a rutas de la lista blanca.
// Regla 9: cada bug corregido trae su test.
import { describe, it, expect } from 'vitest';
import { destinoSeguro } from '../../../src/ui/components/guardSesion.js';

describe('destinoSeguro', () => {
  it('destinoSeguro_rutaDeLaListaBlanca_laDevuelve', () => {
    expect(destinoSeguro('/admin')).toBe('/admin');
  });

  it('destinoSeguro_sitioExterno_devuelveElDestinoPorDefecto', () => {
    expect(destinoSeguro('https://malicioso.test')).toBe('/admin');
  });

  it('destinoSeguro_rutaSinProtocolo_devuelveElDestinoPorDefecto', () => {
    expect(destinoSeguro('//malicioso.test')).toBe('/admin');
  });

  it('destinoSeguro_sinParametro_devuelveElDestinoPorDefectoIndicado', () => {
    expect(destinoSeguro(null, '/')).toBe('/');
  });
});
