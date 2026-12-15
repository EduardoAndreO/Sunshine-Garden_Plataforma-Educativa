// Los repos de memoria cumplen el mismo contrato que los de Supabase. Son los que usan los tests de los
// casos de uso: rápidos, sin red y sin base (regla 9: solo se mockea la frontera).
import { describe, it, beforeEach } from 'vitest';
import { casosContratoAlumnosRepo, sembrarAlumnosDelContrato } from '../../contratos/alumnosRepo.contrato.js';
import { casosContratoMovimientosRepo } from '../../contratos/movimientosRepo.contrato.js';
import { crearAlumnosMemoria } from '../../../src/infrastructure/repos/alumnosMemoria.js';
import { crearMovimientosMemoria } from '../../../src/infrastructure/repos/movimientosMemoria.js';
import { casosContratoPartesMensualesRepo, PARTES_DEL_CONTRATO } from '../../contratos/partesMensualesRepo.contrato.js';
import { crearPartesMensualesMemoria } from '../../../src/infrastructure/repos/partesMensualesMemoria.js';

describe('contrato AlumnosRepo · Memoria', () => {
  let repo;

  beforeEach(async () => {
    repo = crearAlumnosMemoria();
    await sembrarAlumnosDelContrato(repo);
  });

  for (const [nombre, caso] of Object.entries(casosContratoAlumnosRepo)) it(nombre, () => caso(repo));
});

describe('contrato MovimientosRepo · Memoria', () => {
  let repo;

  beforeEach(() => {
    repo = crearMovimientosMemoria();
  });

  for (const [nombre, caso] of Object.entries(casosContratoMovimientosRepo)) it(nombre, () => caso(repo));
});

describe('contrato PartesMensualesRepo · Memoria', () => {
  let repo;

  beforeEach(() => {
    repo = crearPartesMensualesMemoria(PARTES_DEL_CONTRATO);
  });

  for (const [nombre, caso] of Object.entries(casosContratoPartesMensualesRepo)) it(nombre, () => caso(repo));
});
