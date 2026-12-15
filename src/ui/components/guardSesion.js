// Guard del portal privado: consulta la sesión ANTES de pedir cualquier dato (regla 7).
// Sin sesión redirige al login y devuelve null; quien lo llama no debe cargar nada en ese caso.
// auth y redirigir llegan inyectados para poder probarlo sin navegador ni Supabase.
export async function exigirSesion({ auth, redirigir, rutaActual }) {
  const sesion = await auth.sesionActual();
  if (sesion) return sesion;
  redirigir(`/login?siguiente=${encodeURIComponent(rutaActual)}`);
  return null;
}

// Lista blanca de rutas a las que el login puede volver. Filtrar el texto ("empieza con /", "no con //")
// siempre deja algún truco afuera; devolver una constante propia hace imposible una redirección abierta (S6105).
const RUTAS_DE_REGRESO = ['/admin', '/admin/matricula', '/admin/parte'];

export function destinoSeguro(siguiente, porDefecto = '/admin') {
  const posicion = RUTAS_DE_REGRESO.indexOf(siguiente);
  return posicion === -1 ? porDefecto : RUTAS_DE_REGRESO[posicion];
}
