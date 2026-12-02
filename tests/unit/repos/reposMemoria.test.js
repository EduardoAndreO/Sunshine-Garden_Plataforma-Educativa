// Los repos de memoria cumplen el mismo contrato que los de Supabase. Son los que usan los tests de los
// casos de uso: rápidos, sin red y sin base (regla 9: solo se mockea la frontera).
import { probarContratoAlumnosRepo } from '../../contratos/alumnosRepo.contrato.js';
import { probarContratoMovimientosRepo } from '../../contratos/movimientosRepo.contrato.js';
import { crearAlumnosMemoria } from '../../../src/infrastructure/repos/alumnosMemoria.js';
import { crearMovimientosMemoria } from '../../../src/infrastructure/repos/movimientosMemoria.js';

probarContratoAlumnosRepo('Memoria', () => crearAlumnosMemoria());
probarContratoMovimientosRepo('Memoria', () => crearMovimientosMemoria());
