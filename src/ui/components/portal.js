// Arranque común de las páginas del portal: service worker, guard de sesión y botón de cerrar sesión.
// Devuelve la sesión solo si existe; sin sesión ya redirigió al login y la página no debe pedir datos (regla 7).
import { auth } from '../../infrastructure/auth/clienteNavegador.js';
import { exigirSesion } from './guardSesion.js';
import { registrarServiceWorker } from './registrarServiceWorker.js';

export async function iniciarPortal() {
  registrarServiceWorker();

  const sesion = await exigirSesion({
    auth,
    redirigir: (ruta) => location.replace(ruta),
    rutaActual: location.pathname,
  });
  if (!sesion) return null;

  document.querySelector('#correo-usuaria').textContent = sesion.correo;
  document.querySelector('#cerrar-sesion').addEventListener('click', async () => {
    await auth.cerrarSesion();
    location.replace('/login');
  });
  document.querySelector('#verificando').classList.add('oculto');
  document.querySelector('#portal').classList.remove('oculto');
  return sesion;
}

// Mensaje único cuando la base o la red fallan: la usuaria no tiene que entender el error técnico.
export const MENSAJE_SIN_DATOS = 'No se pudieron cargar los datos. Revisá la conexión a internet y volvé a intentar.';
