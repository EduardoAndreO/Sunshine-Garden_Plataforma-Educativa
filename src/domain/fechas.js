// Fechas del negocio como texto ISO "AAAA-MM-DD" (el mismo formato del tipo date de PostgreSQL).
// "hoy" se recibe como parámetro en vez de leer el reloj: así el dominio es puro y los tests son
// deterministas (un test escrito hoy no se rompe mañana).

const FORMATO_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export function esFechaIsoValida(texto) {
  if (typeof texto !== 'string') return false;

  const coincidencia = FORMATO_ISO.exec(texto);
  if (!coincidencia) return false;

  const [anio, mes, dia] = coincidencia.slice(1).map(Number);
  // Date "corrige" fechas imposibles (30 de febrero → 2 de marzo); si cambió, la fecha no existe.
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
}

// Comparar texto ISO es seguro porque el formato tiene ancho fijo y va de lo mayor a lo menor.
export function esFechaFutura(fecha, hoy) {
  return fecha > hoy;
}

export function esFechaNacimientoValida(fecha, hoy) {
  return esFechaIsoValida(fecha) && !esFechaFutura(fecha, hoy);
}

const ENERO = 1;
const DICIEMBRE = 12;

// El inicial de un mes es el final del mes anterior; el de enero sale de diciembre del año anterior.
export function mesAnterior(anio, mes) {
  if (mes === ENERO) return { anio: anio - 1, mes: DICIEMBRE };
  return { anio, mes: mes - 1 };
}
