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

export const auth = crearAuthSupabase(crearCliente());
