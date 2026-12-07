// Puerto de autenticación sobre Supabase Auth. La UI solo conoce este contrato:
//   sesionActual()  → { correo } | null
//   iniciarSesion(correo, clave) → { correo }   (lanza ErrorAutenticacion si falla)
//   cerrarSesion()
// El cliente de supabase-js llega inyectado (D de SOLID): sin configuración, el puerto responde "sin sesión".
import { borrarCookieSesion, guardarCookieSesion } from './cookieSesion.js';

export class ErrorAutenticacion extends Error {
  constructor(mensaje, opciones) {
    super(mensaje, opciones);
    this.name = 'ErrorAutenticacion';
  }
}

const MENSAJE_SIN_CONFIGURAR = 'El acceso todavía no está configurado en este sitio. Avisale a la administración.';
const MENSAJE_CREDENCIALES = 'Correo o contraseña incorrectos.';

const aSesion = (sesion) => (sesion ? { correo: sesion.user?.email ?? '' } : null);

export function crearAuthSupabase(cliente) {
  if (cliente) {
    // Mantiene la cookie del borde igual al token vigente (inicio, renovación automática y cierre).
    cliente.auth.onAuthStateChange((_evento, sesion) => {
      if (sesion) guardarCookieSesion(sesion.access_token, sesion.expires_in ?? 3600);
      else borrarCookieSesion();
    });
  }

  return {
    async sesionActual() {
      if (!cliente) return null;
      const { data } = await cliente.auth.getSession();
      return aSesion(data.session);
    },

    async iniciarSesion(correo, clave) {
      if (!cliente) throw new ErrorAutenticacion(MENSAJE_SIN_CONFIGURAR);
      const { data, error } = await cliente.auth.signInWithPassword({ email: correo, password: clave });
      if (error) throw new ErrorAutenticacion(MENSAJE_CREDENCIALES, { cause: error });
      return aSesion(data.session);
    },

    async cerrarSesion() {
      borrarCookieSesion();
      if (cliente) await cliente.auth.signOut();
    },
  };
}
