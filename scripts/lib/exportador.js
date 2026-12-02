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

// Mínimos del entregable 9 (§2 del plan). Devuelve la lista de lo que falta; vacía = cumple.
// El CI la corre sobre una base recién migrada y sembrada, así un cambio de esquema que rompa el entregable
// se detecta en el PR y no el día de la entrega.
const MINIMOS = Object.freeze({ tablasConPk: 5, llavesForaneas: 2, indices: 1, tablasConDatos: 3, tablasConRls: 2 });

export function verificarMinimos({ tablas }) {
  const contar = (condicion) => tablas.filter(condicion).length;
  const sumar = (medir) => tablas.reduce((total, t) => total + medir(t), 0);

  const medidas = [
    [contar((t) => t.columnas.some((c) => c.pk)), MINIMOS.tablasConPk, 'Se necesitan ≥5 tablas con PK'],
    [sumar((t) => t.relaciones.length), MINIMOS.llavesForaneas, 'Se necesitan ≥2 llaves foráneas'],
    [sumar((t) => t.indices.length), MINIMOS.indices, 'Se necesita ≥1 índice'],
    [contar((t) => t.filas > 0), MINIMOS.tablasConDatos, 'Se necesitan ≥3 tablas con datos'],
    [contar((t) => t.rls), MINIMOS.tablasConRls, 'Se necesitan ≥2 tablas con RLS'],
  ];
  return medidas.filter(([hay, minimo]) => hay < minimo).map(([hay, , texto]) => `${texto} y hay ${hay}.`);
}
