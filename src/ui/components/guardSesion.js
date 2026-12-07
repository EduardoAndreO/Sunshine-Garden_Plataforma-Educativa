// Guard del portal privado: consulta la sesión ANTES de pedir cualquier dato (regla 7).
// Sin sesión redirige al login y devuelve null; quien lo llama no debe cargar nada en ese caso.
// auth y redirigir llegan inyectados para poder probarlo sin navegador ni Supabase.
export async function exigirSesion({ auth, redirigir, rutaActual }) {
  const sesion = await auth.sesionActual();
  if (sesion) return sesion;
  redirigir(`/login?siguiente=${encodeURIComponent(rutaActual)}`);
  return null;
}

// Solo se aceptan rutas internas ("/admin"), nunca "//otro-sitio" ni "https://...": evita redirecciones abiertas.
export function destinoSeguro(siguiente, porDefecto = '/admin') {
  if (typeof siguiente !== 'string') return porDefecto;
  if (!siguiente.startsWith('/') || siguiente.startsWith('//') || siguiente.includes('\')) return porDefecto;
  return siguiente;
}
