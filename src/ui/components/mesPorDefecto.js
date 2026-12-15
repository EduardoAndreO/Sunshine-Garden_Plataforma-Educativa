// El parte se prepara al terminar el mes: por defecto se muestra el del mes anterior al de hoy.
import { mesAnterior } from '../../domain/fechas.js';

export function mesPorDefecto(hoy = new Date()) {
  return mesAnterior(hoy.getFullYear(), hoy.getMonth() + 1);
}
