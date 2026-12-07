// Copia del token de acceso en una cookie para que el middleware del borde (middleware.js) pueda decidir,
// ANTES de servir el portal, si hay sesión (regla 7). supabase-js guarda la sesión en localStorage,
// que el servidor no ve. La cookie no da acceso a datos: la RLS de Supabase vuelve a validar el token.
export const NOMBRE_COOKIE_SESION = 'sg_token';

export function guardarCookieSesion(token, segundosDeVida, documento = globalThis.document) {
  const segura = documento.location?.protocol === 'https:' ? '; Secure' : '';
  documento.cookie = `${NOMBRE_COOKIE_SESION}=${encodeURIComponent(token)}; Path=/; Max-Age=${segundosDeVida}; SameSite=Lax${segura}`;
}

export function borrarCookieSesion(documento = globalThis.document) {
  documento.cookie = `${NOMBRE_COOKIE_SESION}=; Path=/; Max-Age=0; SameSite=Lax`;
}

// Lee una cookie de la cabecera "Cookie" de una petición (lado servidor).
export function leerCookie(cabeceraCookie, nombre) {
  if (!cabeceraCookie) return null;
  for (const parte of cabeceraCookie.split(';')) {
    const [clave, ...resto] = parte.trim().split('=');
    if (clave === nombre) return decodeURIComponent(resto.join('='));
  }
  return null;
}
