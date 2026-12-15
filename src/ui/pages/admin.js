// Panel del portal (paso 2 del recorrido): cifras de la matrícula, estado del parte y movimientos del mes.
// Solo lee: llama al caso de uso y dibuja. Las reglas viven en src/domain (regla 12).
import { consultarParteDelMes } from '../../application/consultarParteDelMes.js';
import { el, reemplazarContenido } from '../components/dom.js';
import { mesParaLaUrl, mesYAnio } from '../components/formato.js';
import { mesPorDefecto } from '../components/mesPorDefecto.js';
import { iniciarPortal, MENSAJE_SIN_DATOS } from '../components/portal.js';
import { crearRepos } from '../components/repos.js';
import { aviso, cifra, filaMovimiento, filaVacia } from '../components/vistas.js';

const estado = document.querySelector('#estado-panel');
const listaMovimientos = document.querySelector('#movimientos-del-mes');

function dibujarEstado(mes, { parte, faltaCerrar }, matricula) {
  const cifras = el(
    'ul',
    { class: 'cifras' },
    cifra(matricula.F, 'Niñas activas', 'cifra-ninas'),
    cifra(matricula.M, 'Varones activos', 'cifra-varones'),
    cifra(parte ? parte.total.final : '—', `Final de ${mesYAnio(mes)}`),
  );

  if (faltaCerrar) {
    return [cifras, aviso('alerta', 'Falta un parte por cerrar', el('p', {}, `Para calcular ${mesYAnio(mes)} hace falta el parte cerrado de ${mesYAnio(faltaCerrar)}.`))];
  }
  const estadoDelParte = parte.cuadra
    ? aviso('exito', 'El parte cuadra: 0 diferencias', el('p', {}, `El final de ${mesYAnio(mes)} coincide con la matrícula activa, por niñas y por varones.`))
    : aviso('error', 'El parte no cuadra', el('p', {}, 'El final no coincide con la matrícula activa. Revisá los movimientos del mes.'));
  return [cifras, estadoDelParte];
}

async function cargarPanel() {
  const mes = mesPorDefecto();
  document.querySelector('#mes-del-panel').textContent = mesYAnio(mes);
  document.querySelector('#titulo-movimientos').textContent = `Movimientos de ${mesYAnio(mes)}`;
  document.querySelector('#enlace-parte').href = `/admin/parte?mes=${mesParaLaUrl(mes)}`;

  const repos = crearRepos();
  try {
    const [resultado, matricula] = await Promise.all([
      consultarParteDelMes({ ...repos, ...mes }),
      repos.alumnosRepo.contarActivosPorSexo(),
    ]);
    reemplazarContenido(estado, dibujarEstado(mes, resultado, matricula));
    const movimientos = resultado.parte?.movimientos ?? [];
    reemplazarContenido(
      listaMovimientos,
      movimientos.length ? movimientos.map(filaMovimiento) : filaVacia('No hubo ingresos, egresos ni traslados este mes.'),
    );
  } catch (error) {
    console.error(error);
    reemplazarContenido(estado, aviso('error', 'Sin conexión', el('p', {}, MENSAJE_SIN_DATOS)));
    reemplazarContenido(listaMovimientos, filaVacia('Sin datos.'));
  }
}

if (await iniciarPortal()) await cargarPanel();
