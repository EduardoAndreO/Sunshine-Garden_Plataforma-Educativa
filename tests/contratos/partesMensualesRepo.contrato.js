// Contrato del repositorio de partes mensuales (regla 2 de CLAUDE.md). Memoria y Supabase cumplen los mismos tests.
// El final de un parte CERRADO es el inicial del mes siguiente: es lo único que el portal le pide a este repo.
// Usa el año 2001 para no chocar con las semillas demo (UNIQUE anio, mes en Supabase).
import { expect } from 'vitest';

export const ANIO_DEL_CONTRATO = 2001;

export const PARTES_DEL_CONTRATO = Object.freeze([
  { anio: ANIO_DEL_CONTRATO, mes: 10, final: { F: 7, M: 5 }, cerrado: true },
  { anio: ANIO_DEL_CONTRATO, mes: 11, final: { F: 6, M: 6 }, cerrado: false },
]);

export const casosContratoPartesMensualesRepo = {
  finalCerrado_parteCerrado_devuelveElFinalPorSexo: async (repo) => {
    expect(await repo.finalCerrado(ANIO_DEL_CONTRATO, 10)).toEqual({ F: 7, M: 5 });
  },

  // Un parte abierto todavía puede cambiar: no sirve como inicial del mes siguiente.
  finalCerrado_parteAbierto_devuelveNull: async (repo) => {
    expect(await repo.finalCerrado(ANIO_DEL_CONTRATO, 11)).toBeNull();
  },

  finalCerrado_mesSinParte_devuelveNull: async (repo) => {
    expect(await repo.finalCerrado(ANIO_DEL_CONTRATO, 3)).toBeNull();
  },
};
