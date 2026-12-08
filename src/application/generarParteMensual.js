// Caso de uso: arma el Parte Mensual de un mes con los datos que le dan los repositorios.
// DIP (principio 9): recibe los repos inyectados y solo conoce su contrato, así que corre igual con
// ...Memoria en los tests y con ...Supabase en producción. Las reglas viven en src/domain.
import { calcularParteMensual, cuadraConMatricula } from '../domain/parteMensual.js';

// Los movimientos guardan solo el alumnoId: el sexo sale del alumno, aunque ya esté inactivo (un egreso).
async function conSexoDelAlumno(movimientos, alumnosRepo) {
  return Promise.all(
    movimientos.map(async (movimiento) => {
      const alumno = await alumnosRepo.porId(movimiento.alumnoId);
      return { ...movimiento, sexo: alumno?.sexo };
    }),
  );
}

export async function generarParteMensual({ alumnosRepo, movimientosRepo, anio, mes, inicial }) {
  const movimientosDelMes = await movimientosRepo.delMes(anio, mes);
  const movimientos = await conSexoDelAlumno(movimientosDelMes, alumnosRepo);
  const parte = calcularParteMensual({ inicial, movimientos });
  const matricula = await alumnosRepo.contarActivosPorSexo();

  return { ...parte, matricula, cuadra: cuadraConMatricula(parte.final, matricula) };
}
