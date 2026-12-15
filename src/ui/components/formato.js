// Textos de pantalla: cómo se escribe en el libro cada mes, sexo y tipo de movimiento. Solo presentación.
const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export const nombreDelMes = (mes) => MESES[mes - 1];

export const mesYAnio = ({ anio, mes }) => `${nombreDelMes(mes)} de ${anio}`;

// "2026-11-03" → "03 nov"
export function fechaCorta(fechaIso) {
  const [, mes, dia] = fechaIso.split('-');
  return `${dia} ${MESES_CORTOS[Number(mes) - 1]}`;
}

export const ETIQUETA_SEXO = Object.freeze({ F: 'Niña', M: 'Varón' });
export const CLASE_SEXO = Object.freeze({ F: 'insignia-ninas', M: 'insignia-varones' });

export const ETIQUETA_TIPO = Object.freeze({ ingreso: 'Ingreso', egreso: 'Egreso', traslado: 'Traslado' });

// "0599202000001" → "0599-2020-00001", como se escribe el DNI hondureño.
export function dniLegible(dni) {
  if (typeof dni !== 'string' || dni.length !== 13) return dni ?? '';
  return `${dni.slice(0, 4)}-${dni.slice(4, 8)}-${dni.slice(8)}`;
}

// "2026-11" → { anio: 2026, mes: 11 }; cualquier otra cosa → null (la página usa el mes por defecto).
export function leerMesDeLaUrl(texto) {
  const coincidencia = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(texto ?? '');
  return coincidencia ? { anio: Number(coincidencia[1]), mes: Number(coincidencia[2]) } : null;
}

export const mesParaLaUrl = ({ anio, mes }) => `${anio}-${String(mes).padStart(2, '0')}`;
