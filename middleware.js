// Middleware de Vercel: protege el portal privado ANTES de servir el HTML (regla 7).
// Sin cookie de sesión, o con un token que Supabase rechaza, redirige a /login y nunca entrega el portal.
// Es defensa en profundidad: los datos además están protegidos por la RLS de Supabase.
import { next } from '@vercel/functions';
import { leerCookie, NOMBRE_COOKIE_SESION } from './src/infrastructure/auth/cookieSesion.js';

export const config = { matcher: ['/admin', '/admin.html', '/admin/:path*'] };

function aLogin(request) {
  const destino = new URL('/login', request.url);
  destino.searchParams.set('siguiente', '/admin');
  return new Response(null, {
    status: 307,
    headers: { Location: destino.toString(), 'Cache-Control': 'no-store' },
  });
}

async function tokenEsValido(token) {
  const url = process.env.VITE_SUPABASE_URL;
  const llaveAnonima = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !llaveAnonima) return false; // sin configuración, el portal queda cerrado (falla segura)
  try {
    const respuesta = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: llaveAnonima, Authorization: `Bearer ${token}` },
    });
    return respuesta.ok;
  } catch {
    return false;
  }
}

export default async function middleware(request) {
  const token = leerCookie(request.headers.get('cookie'), NOMBRE_COOKIE_SESION);
  if (!token || !(await tokenEsValido(token))) return aLogin(request);
  return next({ headers: { 'Cache-Control': 'private, no-store' } });
}
