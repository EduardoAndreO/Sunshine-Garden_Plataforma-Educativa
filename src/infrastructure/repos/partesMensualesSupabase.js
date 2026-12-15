// PartesMensualesRepo sobre Supabase: mismo contrato que partesMensualesMemoria.js
// (tests/contratos/partesMensualesRepo.contrato.js). Lee la foto del parte cerrado (§6.2): no recalcula.
import { datosOError } from './respuestaSupabase.js';

export function crearPartesMensualesSupabase(cliente) {
  return {
    async finalCerrado(anio, mes) {
      const fila = datosOError(
        await cliente
          .from('partes_mensuales')
          .select('final_f, final_m')
          .eq('anio', anio)
          .eq('mes', mes)
          .eq('cerrado', true)
          .maybeSingle(),
        'leer el parte cerrado',
      );
      return fila ? { F: fila.final_f, M: fila.final_m } : null;
    },
  };
}
