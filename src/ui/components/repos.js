// Raíz de composición del portal: une los repos de Supabase con el cliente que ya tiene la sesión.
// Las páginas solo ven repos con el contrato del negocio (regla 2), nunca el cliente de Supabase.
import { cliente } from '../../infrastructure/auth/clienteNavegador.js';
import { crearAlumnosSupabase } from '../../infrastructure/repos/alumnosSupabase.js';
import { crearMovimientosSupabase } from '../../infrastructure/repos/movimientosSupabase.js';
import { crearPartesMensualesSupabase } from '../../infrastructure/repos/partesMensualesSupabase.js';

export function crearRepos() {
  return {
    alumnosRepo: crearAlumnosSupabase(cliente),
    movimientosRepo: crearMovimientosSupabase(cliente),
    partesRepo: crearPartesMensualesSupabase(cliente),
  };
}
