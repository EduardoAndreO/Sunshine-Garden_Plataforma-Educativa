// DNI hondureño (Registro Nacional de las Personas): 13 dígitos con el formato DDMM-AAAA-NNNNN.
// DD es el departamento (01–18) y MM el municipio. Los guiones son opcionales al escribirlo,
// pero se guarda sin guiones para que el UNIQUE de la base no vea dos DNI distintos.
// La misma regla está como CHECK en migrations/0002_tablas.sql (defensa en la base, no solo en la UI).

const FORMATO_DNI = /^(\d{4})-?(\d{4})-?(\d{5})$/;
const DEPARTAMENTO_MINIMO = 1;
const DEPARTAMENTO_MAXIMO = 18;

export function normalizarDni(texto) {
  if (typeof texto !== 'string') return null;

  const coincidencia = FORMATO_DNI.exec(texto.trim());
  if (!coincidencia) return null;

  const [, departamentoYMunicipio, anio, correlativo] = coincidencia;
  return `${departamentoYMunicipio}${anio}${correlativo}`;
}

export function esDniValido(texto) {
  const dni = normalizarDni(texto);
  if (!dni) return false;

  const departamento = Number(dni.slice(0, 2));
  return departamento >= DEPARTAMENTO_MINIMO && departamento <= DEPARTAMENTO_MAXIMO;
}
