import { getSupabaseAuth } from './supabaseAdmin.js';

/**
 * Valida el token Bearer emitido por Supabase Auth para rutas de administración.
 */
export async function requireAuth(req) {
  const header = req.headers?.authorization || req.headers?.Authorization || '';
  const match = String(header).match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();

  if (!token) {
    throw Object.assign(new Error('No autorizado: falta token de autenticación.'), {
      statusCode: 401,
    });
  }

  const supabase = getSupabaseAuth();
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data?.user) {
    throw Object.assign(new Error('Sesión inválida o expirada.'), {
      statusCode: 401,
    });
  }

  return data.user;
}
