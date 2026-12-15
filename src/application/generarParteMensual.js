// Caso de uso: arma el Parte Mensual de un mes con los datos que le dan los repositorios.
// DIP (principio 9): recibe los repos inyectados y solo conoce su contrato, así que corre igual con
// ...Memoria en los tests y con ...Supabase en producción. Las reglas viven en src/domain.
import { calcularParteMensual, cuadraConMatricula } from '../domain/parteMensual.js';

// Los movimientos guardan solo el alumnoId: el sexo (y el nombre, para mostrarlo) salen del alumno,
// aunque ya esté inactivo (un egreso).
async function conDatosDelAlumno(movimientos, alumnosRepo) {
  return Promise.all(
    movimientos.map(async (movimiento) => {
      const alumno = await alumnosRepo.porId(movimiento.alumnoId);
      return { ...movimiento, sexo: alumno?.sexo, nombreCompleto: alumno?.nombreCompleto ?? '' };
    }),
  );
}

export async function generarParteMensual({ alumnosRepo, movimientosRepo, anio, mes, inicial }) {
  const movimientosDelMes = await movimientosRepo.delMes(anio, mes);
  const movimientos = await conDatosDelAlumno(movimientosDelMes, alumnosRepo);
  const parte = calcularParteMensual({ inicial, movimientos });
  const matricula = await alumnosRepo.contarActivosPorSexo();

  return { ...parte, movimientos, matricula, cuadra: cuadraConMatricula(parte.final, matricula) };
}
