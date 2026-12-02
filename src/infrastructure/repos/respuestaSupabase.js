// Única puerta por la que pasa una respuesta de supabase-js: si trae error lo convierte en ErrorPersistencia,
// si no devuelve solo los datos. Así el {data, error} nunca sale de infraestructura (regla 2 de CLAUDE.md).
import { ErrorPersistencia } from '../../application/errores.js';

export function datosOError({ data, error }, accion) {
  if (error) throw new ErrorPersistencia(`No se pudo ${accion}: ${error.message}`, { cause: error });
  return data;
}

export function conteoOError({ count, error }, accion) {
  if (error) throw new ErrorPersistencia(`No se pudo ${accion}: ${error.message}`, { cause: error });
  return count ?? 0;
}
