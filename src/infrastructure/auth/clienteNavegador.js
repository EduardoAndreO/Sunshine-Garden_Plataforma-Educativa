// Crea el cliente de Supabase del navegador con las variables VITE_ (la anon key es pública por diseño;
// lo que protege los datos es la RLS). Si faltan, devuelve null y el sitio público sigue funcionando.
import { createClient } from '@supabase/supabase-js';
import { crearAuthSupabase } from './authSupabase.js';

function crearCliente() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const llaveAnonima = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !llaveAnonima) return null;
  return createClient(url, llaveAnonima, { auth: { persistSession: true, autoRefreshToken: true } });
}

// El mismo cliente sirve a la autenticación y a los repos: así las consultas llevan la sesión y pasan por la RLS.
export const cliente = crearCliente();
export const auth = crearAuthSupabase(cliente);
