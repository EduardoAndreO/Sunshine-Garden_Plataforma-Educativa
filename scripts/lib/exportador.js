// Arma docs/db-export.json (entregable 9) a partir de lo que devuelve el catálogo de PostgreSQL.
// Función pura: recibe filas ya consultadas y devuelve el objeto. Solo ESQUEMA y CONTEOS, nunca el contenido
// de una fila: el archivo es público y la base tiene datos de menores (regla 6).

// Tabla de control del runner: no es parte del modelo de datos.
const TABLAS_EXCLUIDAS = new Set(['schema_migrations']);

const porNombre = (a, b) => a.nombre.localeCompare(b.nombre);

function agruparPorTabla(filas) {
  const grupos = new Map();
  for (const fila of filas) {
    if (!grupos.has(fila.tabla)) grupos.set(fila.tabla, []);
    grupos.get(fila.tabla).push(fila);
  }
  return (tabla) => grupos.get(tabla) ?? [];
}

export function construirExport({ generadoAt, motor, tablas, columnas, llavesPrimarias, indices, relaciones, politicas, conteos }) {
  const columnasDe = agruparPorTabla(columnas);
  const indicesDe = agruparPorTabla(indices);
  const relacionesDe = agruparPorTabla(relaciones);
  const politicasDe = agruparPorTabla(politicas);
  const esPk = new Set(llavesPrimarias.map((pk) => `${pk.tabla}.${pk.columna}`));

  const describirTabla = ({ tabla, rls }) => ({
    nombre: tabla,
    filas: conteos[tabla] ?? 0,
    rls,
    columnas: columnasDe(tabla).map((c) => ({
      nombre: c.columna,
      tipo: c.tipo,
      pk: esPk.has(`${tabla}.${c.columna}`),
      nulo: c.nulo,
    })),
    indices: indicesDe(tabla)
      .map((i) => ({ nombre: i.nombre, definicion: i.definicion }))
      .sort(porNombre),
    relaciones: relacionesDe(tabla).map((r) => ({
      columna: r.columna,
      tabla_referida: r.tablaReferida,
      columna_referida: r.columnaReferida,
    })),
    politicas_rls: politicasDe(tabla)
      .map((p) => ({ nombre: p.nombre, operacion: p.operacion }))
      .sort(porNombre),
  });

  return {
    generado_at: generadoAt,
    motor,
    tablas: tablas
      .filter((t) => !TABLAS_EXCLUIDAS.has(t.tabla))
      .map(describirTabla)
      .sort(porNombre),
  };
}
