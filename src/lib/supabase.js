import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
});

export async function obtenerUsuarioActual() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export function esAdminUser(user) {
  return user?.user_metadata?.rol === 'admin';
}

export async function obtenerSocioDelUsuario(userId) {
  const { data } = await supabase.from('socios').select('*').eq('user_id', userId).single();
  return data;
}
