import { createClient } from '@supabase/supabase-js';

let cachedAdminClient = null;
let cachedAuthClient = null;

const getSupabaseUrl = () =>
  (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();

/**
 * Cliente privilegiado (Service Role) para lecturas/escrituras desde Serverless Functions.
 * Nunca se expone al navegador.
 */
export function getSupabaseAdmin() {
  if (cachedAdminClient) return cachedAdminClient;

  const url = getSupabaseUrl();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!url || !key) {
    throw Object.assign(
      new Error('Faltan variables de entorno SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en Vercel.'),
      { statusCode: 500 }
    );
  }

  cachedAdminClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedAdminClient;
}

/**
 * Cliente para verificar JWT de usuarios autenticados en Supabase Auth.
 */
export function getSupabaseAuth() {
  if (cachedAuthClient) return cachedAuthClient;

  const url = getSupabaseUrl();
  const key = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();

  if (!url || !key) {
    throw Object.assign(
      new Error('Faltan variables de entorno de Supabase en Vercel.'),
      { statusCode: 500 }
    );
  }

  cachedAuthClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedAuthClient;
}
