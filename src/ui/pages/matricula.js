// Matrícula (paso 3 del recorrido): cuántos activos hay por sexo y búsqueda de alumnos por nombre.
// Usa el repo con su contrato del negocio: alumnosActivos(), porNombre(texto), contarActivosPorSexo().
import { el, reemplazarContenido } from '../components/dom.js';
import { dniLegible } from '../components/formato.js';
import { iniciarPortal, MENSAJE_SIN_DATOS } from '../components/portal.js';
import { crearRepos } from '../components/repos.js';
import { aviso, cifra, filaVacia, insignia, insigniaSexo } from '../components/vistas.js';

const ESPERA_AL_ESCRIBIR_MS = 250; // no consultar en cada tecla
const lista = document.querySelector('#lista-alumnos');
const resumen = document.querySelector('#resumen-busqueda');
const campo = document.querySelector('#texto-buscado');

function filaAlumno(alumno) {
  return el(
    'li',
    { class: 'fila' },
    el(
      'span',
      { class: 'fila-principal' },
      el('span', { class: 'fila-titulo' }, alumno.nombreCompleto),
      el('span', { class: 'fila-detalle' }, `${alumno.grado} · DNI ${dniLegible(alumno.dni)}`),
    ),
    insigniaSexo(alumno.sexo),
    alumno.activo ? insignia('Activo') : insignia('Egresó', 'insignia-inactivo'),
  );
}

function dibujarAlumnos(alumnos, texto) {
  resumen.textContent = texto
    ? `${alumnos.length} resultado(s) para «${texto}», activos y egresados.`
    : `${alumnos.length} alumnos activos, en orden alfabético.`;
  reemplazarContenido(lista, alumnos.length ? alumnos.map(filaAlumno) : filaVacia('No hay alumnos con ese nombre.'));
}

function mostrarError(error) {
  console.error(error);
  resumen.textContent = '';
  reemplazarContenido(lista, el('li', {}, aviso('error', 'Sin conexión', el('p', {}, MENSAJE_SIN_DATOS))));
}

async function iniciarMatricula() {
  const { alumnosRepo } = crearRepos();

  const buscar = async (texto) => {
    try {
      const alumnos = texto ? await alumnosRepo.porNombre(texto) : await alumnosRepo.alumnosActivos();
      // Si la usuaria siguió escribiendo, esta respuesta ya es vieja: se descarta.
      if (texto === campo.value.trim()) dibujarAlumnos(alumnos, texto);
    } catch (error) {
      mostrarError(error);
    }
  };

  let espera;
  campo.addEventListener('input', () => {
    clearTimeout(espera);
    // buscar() atrapa sus propios errores: no hay nada que esperar dentro del temporizador.
    espera = setTimeout(() => void buscar(campo.value.trim()), ESPERA_AL_ESCRIBIR_MS);
  });
  document.querySelector('#form-buscar').addEventListener('submit', (evento) => {
    evento.preventDefault();
    void buscar(campo.value.trim());
  });

  campo.value = new URLSearchParams(location.search).get('q') ?? '';
  try {
    const conteo = await alumnosRepo.contarActivosPorSexo();
    reemplazarContenido(
      document.querySelector('#conteo-matricula'),
      cifra(conteo.F, 'Niñas activas', 'cifra-ninas'),
      cifra(conteo.M, 'Varones activos', 'cifra-varones'),
    );
  } catch (error) {
    mostrarError(error);
    return;
  }
  await buscar(campo.value.trim());
}

if (await iniciarPortal()) await iniciarMatricula();
