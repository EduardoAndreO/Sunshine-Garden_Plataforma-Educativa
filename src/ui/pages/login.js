import { auth } from '../../infrastructure/auth/clienteNavegador.js';
import { destinoSeguro } from '../components/guardSesion.js';
import { registrarServiceWorker } from '../components/registrarServiceWorker.js';

registrarServiceWorker();

const formulario = document.querySelector('#form-login');
const boton = formulario.querySelector('button[type="submit"]');
const mensaje = document.querySelector('#mensaje-login');
const destino = destinoSeguro(new URLSearchParams(location.search).get('siguiente'));

// Si ya hay sesión, no tiene sentido volver a pedir la contraseña.
const sesion = await auth.sesionActual();
if (sesion) location.replace(destino);

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const datos = new FormData(formulario);
  mensaje.textContent = '';
  boton.disabled = true;
  try {
    await auth.iniciarSesion(String(datos.get('correo')).trim(), String(datos.get('clave')));
    location.replace(destino);
  } catch (error) {
    mensaje.textContent = error.message;
    boton.disabled = false;
  }
});

// Ver/ocultar la contraseña: en el celular es fácil equivocarse al escribirla a ciegas.
const campoClave = document.querySelector('#clave');
const botonVer = document.querySelector('#ver-clave');
botonVer.addEventListener('click', () => {
  const mostrando = campoClave.type === 'text';
  campoClave.type = mostrando ? 'password' : 'text';
  botonVer.setAttribute('aria-pressed', String(!mostrando));
  botonVer.setAttribute('aria-label', mostrando ? 'Mostrar la contraseña' : 'Ocultar la contraseña');
  botonVer.textContent = mostrando ? '👁️' : '🙈';
});

// Acceso rápido del modo demostración: llena solo el correo ficticio; la contraseña nunca está en el código.
for (const chip of document.querySelectorAll('[data-correo-demo]')) {
  chip.addEventListener('click', () => {
    formulario.querySelector('#correo').value = chip.dataset.correoDemo;
    campoClave.focus();
  });
}
