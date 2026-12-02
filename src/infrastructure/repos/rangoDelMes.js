// [desde, hasta) del mes en texto AAAA-MM-DD: "hasta" es el día 1 del mes siguiente, así no hay que saber
// cuántos días tiene el mes y diciembre pasa bien a enero del año siguiente. Lo comparten Memoria y Supabase.
const dosDigitos = (n) => String(n).padStart(2, '0');

export function rangoDelMes(anio, mes) {
  const siguienteAnio = mes === 12 ? anio + 1 : anio;
  const siguienteMes = mes === 12 ? 1 : mes + 1;
  return {
    desde: `${anio}-${dosDigitos(mes)}-01`,
    hasta: `${siguienteAnio}-${dosDigitos(siguienteMes)}-01`,
  };
}
