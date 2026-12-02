// AlumnosRepo en memoria: mismo contrato que alumnosSupabase.js (tests/contratos/alumnosRepo.contrato.js).
// Sirve para los tests de los casos de uso y para trabajar sin red.
const porNombreCompleto = (a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, 'es');

export function crearAlumnosMemoria(alumnosIniciales = []) {
  const alumnos = new Map(alumnosIniciales.map((a) => [a.id, { ...a }]));
  const copia = (alumno) => ({ ...alumno });

  return {
    async porId(id) {
      return alumnos.has(id) ? copia(alumnos.get(id)) : null;
    },

    async alumnosActivos() {
      return [...alumnos.values()].filter((a) => a.activo).sort(porNombreCompleto).map(copia);
    },

    async porNombre(texto) {
      const buscado = texto.trim().toLocaleLowerCase('es');
      if (buscado === '') return [];
      return [...alumnos.values()]
        .filter((a) => a.nombreCompleto.toLocaleLowerCase('es').includes(buscado))
        .sort(porNombreCompleto)
        .map(copia);
    },

    async contarActivosPorSexo() {
      const conteo = { F: 0, M: 0 };
      for (const alumno of alumnos.values()) if (alumno.activo) conteo[alumno.sexo] += 1;
      return conteo;
    },

    async guardar(alumno) {
      alumnos.set(alumno.id, { ...alumno });
    },
  };
}
