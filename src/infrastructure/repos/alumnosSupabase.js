// AlumnosRepo sobre Supabase: mismo contrato que alumnosMemoria.js (tests/contratos/alumnosRepo.contrato.js).
// Recibe el cliente de supabase-js inyectado (D de SOLID): en tests se pasa uno falso.
// Las consultas corren con la sesión de la usuaria, así que la RLS de 0004 decide qué filas ve.
import { conteoOError, datosOError } from './respuestaSupabase.js';

const TABLA = 'alumnos';
const COLUMNAS = 'id, dni, nombre_completo, sexo, fecha_nacimiento, grado, activo';

const aAlumno = (fila) => ({
  id: fila.id,
  dni: fila.dni,
  nombreCompleto: fila.nombre_completo,
  sexo: fila.sexo,
  fechaNacimiento: fila.fecha_nacimiento,
  grado: fila.grado,
  activo: fila.activo,
});

const aFila = (alumno) => ({
  id: alumno.id,
  dni: alumno.dni,
  nombre_completo: alumno.nombreCompleto,
  sexo: alumno.sexo,
  fecha_nacimiento: alumno.fechaNacimiento,
  grado: alumno.grado,
  activo: alumno.activo,
});

// En ILIKE, % y _ son comodines: "50%" buscaría cualquier cosa. Se escapan para buscar el texto tal cual.
const escaparComodines = (texto) => texto.replace(/[\\%_]/g, (c) => `\\${c}`);

export function crearAlumnosSupabase(cliente) {
  const contarActivos = async (sexo) =>
    conteoOError(
      await cliente.from(TABLA).select('id', { count: 'exact', head: true }).eq('activo', true).eq('sexo', sexo),
      'contar los alumnos activos',
    );

  return {
    async porId(id) {
      const fila = datosOError(await cliente.from(TABLA).select(COLUMNAS).eq('id', id).maybeSingle(), 'leer el alumno');
      return fila ? aAlumno(fila) : null;
    },

    async alumnosActivos() {
      const filas = datosOError(
        await cliente.from(TABLA).select(COLUMNAS).eq('activo', true).order('nombre_completo'),
        'listar los alumnos activos',
      );
      return filas.map(aAlumno);
    },

    async porNombre(texto) {
      const buscado = texto.trim();
      if (buscado === '') return [];
      const filas = datosOError(
        await cliente
          .from(TABLA)
          .select(COLUMNAS)
          .ilike('nombre_completo', `%${escaparComodines(buscado)}%`)
          .order('nombre_completo'),
        'buscar alumnos por nombre',
      );
      return filas.map(aAlumno);
    },

    async contarActivosPorSexo() {
      const [F, M] = await Promise.all([contarActivos('F'), contarActivos('M')]);
      return { F, M };
    },

    async guardar(alumno) {
      datosOError(await cliente.from(TABLA).upsert(aFila(alumno)), 'guardar el alumno');
    },
  };
}
