import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim();
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const createDisabledClient = () => {
  const missingEnvError = () =>
    new Error('Supabase no está configurado: faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env.');

  const makeQuery = () => {
    const result = Promise.resolve({ data: null, error: missingEnvError() });
    const builder = {
      select: () => builder,
      insert: () => builder,
      update: () => builder,
      delete: () => builder,
      eq: () => builder,
      order: () => builder,
      limit: () => builder,
      single: () => result,
      maybeSingle: () => result,
      then: (onFulfilled, onRejected) => result.then(onFulfilled, onRejected),
      catch: (onRejected) => result.catch(onRejected),
      finally: (onFinally) => result.finally(onFinally),
    };
    return builder;
  };

  return {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
      signInWithPassword: async () => ({
        data: { user: null, session: null },
        error: missingEnvError(),
      }),
      signOut: async () => ({ error: null }),
    },
    from: () => makeQuery(),
    storage: {
      from: () => ({
        upload: async () => ({ data: null, error: missingEnvError() }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  };
};

if (!isSupabaseConfigured) {
  console.warn(
    '[Supabase] Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env. La app seguirá cargando en modo solo lectura sin Supabase.'
  );
}

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        lock: async (_name, _acquireTimeout, fn) => {
          return await fn();
        },
      },
    })
  : createDisabledClient();
