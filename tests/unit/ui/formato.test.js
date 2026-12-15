// Textos de pantalla del portal (entregable 15). Tests propuestos por la IA; Eduardo los revisa (regla 11).
import { describe, it, expect } from 'vitest';
import { dniLegible, fechaCorta, leerMesDeLaUrl, mesParaLaUrl, mesYAnio } from '../../../src/ui/components/formato.js';
import { mesPorDefecto } from '../../../src/ui/components/mesPorDefecto.js';

describe('formato', () => {
  it('mesYAnio_noviembre_loEscribeComoEnElLibro', () => {
    expect(mesYAnio({ anio: 2026, mes: 11 })).toBe('noviembre de 2026');
  });

  it('fechaCorta_fechaIso_devuelveDiaYMesCorto', () => {
    expect(fechaCorta('2026-11-03')).toBe('03 nov');
  });

  it('dniLegible_trecedigitos_losAgrupaConGuiones', () => {
    expect(dniLegible('0599202000001')).toBe('0599-2020-00001');
  });

  it('dniLegible_largoDistinto_loDevuelveSinCambios', () => {
    expect(dniLegible('123')).toBe('123');
  });

  it('dniLegible_nulo_devuelveTextoVacio', () => {
    expect(dniLegible(null)).toBe('');
  });

  it('leerMesDeLaUrl_formatoAnioMes_devuelveAnioYMes', () => {
    expect(leerMesDeLaUrl('2026-11')).toEqual({ anio: 2026, mes: 11 });
  });

  it('leerMesDeLaUrl_mesInexistente_devuelveNull', () => {
    expect(leerMesDeLaUrl('2026-13')).toBeNull();
  });

  it('leerMesDeLaUrl_sinParametro_devuelveNull', () => {
    expect(leerMesDeLaUrl(null)).toBeNull();
  });

  it('mesParaLaUrl_mesDeUnDigito_loCompletaConCero', () => {
    expect(mesParaLaUrl({ anio: 2026, mes: 3 })).toBe('2026-03');
  });

  it('mesPorDefecto_enDiciembre_devuelveNoviembre', () => {
    expect(mesPorDefecto(new Date(2026, 11, 15))).toEqual({ anio: 2026, mes: 11 });
  });
});
