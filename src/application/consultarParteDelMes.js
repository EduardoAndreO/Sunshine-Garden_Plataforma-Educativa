// Caso de uso de la pantalla del Parte Mensual: el inicial del mes es el final del parte CERRADO del mes
// anterior. Si ese parte no está cerrado, no se calcula nada: un inicial inventado descuadraría el libro.
import { mesAnterior } from '../domain/fechas.js';
import { generarParteMensual } from './generarParteMensual.js';

export async function consultarParteDelMes({ alumnosRepo, movimientosRepo, partesRepo, anio, mes }) {
  const anterior = mesAnterior(anio, mes);
  const inicial = await partesRepo.finalCerrado(anterior.anio, anterior.mes);
  if (!inicial) return { parte: null, faltaCerrar: anterior };

  const parte = await generarParteMensual({ alumnosRepo, movimientosRepo, anio, mes, inicial });
  return { parte, faltaCerrar: null };
}
