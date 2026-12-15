// El MISMO contrato de tests/contratos, ahora contra Supabase real (regla 2: los mismos tests pasan con ambos).
// Solo corre con SUPABASE_URL_TEST y SUPABASE_SERVICE_KEY_TEST del proyecto DEMO (nunca producción):
// la llave de servicio salta la RLS para poder preparar y limpiar datos. Sin esas variables se omite.
// Usa ids reservados (prefijos aa…/bb…) que no chocan con las semillas y los borra antes de cada test.
import { describe, it, beforeEach } from 'vitest';
import { createClient } from '@supabase/supabase-js';
import { casosContratoAlumnosRepo, sembrarAlumnosDelContrato, alumnoDePrueba } from '../contratos/alumnosRepo.contrato.js';
import { casosContratoMovimientosRepo, ALUMNO_DEL_CONTRATO } from '../contratos/movimientosRepo.contrato.js';
import { crearAlumnosSupabase } from '../../src/infrastructure/repos/alumnosSupabase.js';
import { crearMovimientosSupabase } from '../../src/infrastructure/repos/movimientosSupabase.js';
import {
  casosContratoPartesMensualesRepo,
  PARTES_DEL_CONTRATO,
  ANIO_DEL_CONTRATO,
} from '../contratos/partesMensualesRepo.contrato.js';
import { crearPartesMensualesSupabase } from '../../src/infrastructure/repos/partesMensualesSupabase.js';

const URL = process.env.SUPABASE_URL_TEST;
const LLAVE = process.env.SUPABASE_SERVICE_KEY_TEST;
const PREFIJO_ALUMNOS = 'aa000000-0000-4000-8000-';
const PREFIJO_MOVIMIENTOS = 'bb000000-0000-4000-8000-';

describe.skipIf(!URL || !LLAVE)('repos Supabase contra el proyecto demo', () => {
  const cliente = URL && LLAVE ? createClient(URL, LLAVE, { auth: { persistSession: false } }) : null;

  // LIKE no aplica a uuid: se borra por rango, del …000000000000 al …ffffffffffff del prefijo.
  const borrarRango = (tabla, prefijo) =>
    cliente.from(tabla).delete().gte('id', `${prefijo}000000000000`).lte('id', `${prefijo}ffffffffffff`);

  async function limpiar() {
    await borrarRango('movimientos', PREFIJO_MOVIMIENTOS);
    await borrarRango('alumnos', PREFIJO_ALUMNOS);
  }

  describe('contrato AlumnosRepo · Supabase', () => {
    let repo;

    beforeEach(async () => {
      await limpiar();
      repo = crearAlumnosSupabase(cliente);
      await sembrarAlumnosDelContrato(repo);
    });

    for (const [nombre, caso] of Object.entries(casosContratoAlumnosRepo)) it(nombre, () => caso(repo));
  });

  describe('contrato MovimientosRepo · Supabase', () => {
    let repo;

    beforeEach(async () => {
      await limpiar();
      await crearAlumnosSupabase(cliente).guardar(alumnoDePrueba({ id: ALUMNO_DEL_CONTRATO }));
      repo = crearMovimientosSupabase(cliente);
    });

    for (const [nombre, caso] of Object.entries(casosContratoMovimientosRepo)) it(nombre, () => caso(repo));
  });

  describe('contrato PartesMensualesRepo · Supabase', () => {
    let repo;

    // La tabla guarda columnas por sexo; el contrato habla de { final: { F, M } }.
    const aFila = (p) => ({ anio: p.anio, mes: p.mes, final_f: p.final.F, final_m: p.final.M, cerrado: p.cerrado });

    beforeEach(async () => {
      await cliente.from('partes_mensuales').delete().eq('anio', ANIO_DEL_CONTRATO);
      await cliente.from('partes_mensuales').insert(PARTES_DEL_CONTRATO.map(aFila));
      repo = crearPartesMensualesSupabase(cliente);
    });

    for (const [nombre, caso] of Object.entries(casosContratoPartesMensualesRepo)) it(nombre, () => caso(repo));
  });
});
