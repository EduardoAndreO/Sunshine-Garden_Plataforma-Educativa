import { auth } from '../../infrastructure/auth/clienteNavegador.js';
import { exigirSesion } from '../components/guardSesion.js';
import { registrarServiceWorker } from '../components/registrarServiceWorker.js';

registrarServiceWorker();

const sesion = await exigirSesion({
  auth,
  redirigir: (ruta) => location.replace(ruta),
  rutaActual: location.pathname,
});

// El contenido del portal solo se muestra después de confirmar la sesión.
if (sesion) {
  document.querySelector('#correo-usuaria').textContent = sesion.correo;
  document.querySelector('#verificando').classList.add('oculto');
  document.querySelector('#portal').classList.remove('oculto');
  document.querySelector('#cerrar-sesion').addEventListener('click', async () => {
    await auth.cerrarSesion();
    location.replace('/login');
  });
}
