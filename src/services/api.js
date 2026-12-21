import { supabase } from '../supabaseClient';

const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').trim();
const API_URL = rawApiUrl.replace(/\/+$/, '');

// ─── Caché en memoria + reintentos para lecturas públicas ───
// Evita volver a pedir los datos en cada cambio de pestaña y tolera
// el "arranque en frío" de Render (503 / 429 / errores de red).

const CACHE_TTL_MS = 5 * 60 * 1000;
// Render en plan gratuito puede tardar 15-45 s en despertar de la hibernación.
// Un timeout muy corto (ej. 8 s) aborta la petición antes de que el servidor termine de levantar.
const REQUEST_TIMEOUT_MS = 45000;
const PROFILE_FAST_TIMEOUT_MS = 5000;
const RETRY_DELAYS_MS = [2000, 5000];
const RETRYABLE_STATUS = new Set([429, 502, 503, 504]);

const cache = new Map();    // key -> { data, ts }
const inFlight = new Map(); // key -> Promise

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchWithTimeout = async (url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
};

const fetchJsonWithRetry = async (
    path,
    errorMessage,
    { retryDelays = RETRY_DELAYS_MS, timeoutMs = REQUEST_TIMEOUT_MS } = {}
) => {
    let lastError;
    for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
        try {
            const res = await fetchWithTimeout(`${API_URL}${path}`, {}, timeoutMs);
            if (res.ok) {
                const json = await res.json();
                return json.data;
            }
            lastError = new Error(`${errorMessage} (HTTP ${res.status})`);
            if (!RETRYABLE_STATUS.has(res.status)) throw lastError;
        } catch (err) {
            // Un 503/429 sin cabeceras CORS llega como TypeError y un timeout como AbortError: se reintentan.
            lastError = err;
            const isNetworkError = err instanceof TypeError || err?.name === 'AbortError';
            const isRetryableHttp = /HTTP (429|502|503|504)/.test(err.message || '');
            if (!isNetworkError && !isRetryableHttp) throw err;
        }
        if (attempt < retryDelays.length) {
            const jitter = Math.random() * 400;
            await sleep(retryDelays[attempt] + jitter);
        }
    }
    throw lastError;
};

const cachedGet = (key, path, errorMessage, { ttl = CACHE_TTL_MS } = {}) => {
    const hit = cache.get(key);
    if (hit && Date.now() - hit.ts < ttl) return Promise.resolve(hit.data);

    // Si ya hay una petición en curso para el mismo recurso, se reutiliza.
    if (inFlight.has(key)) return inFlight.get(key);

    const request = fetchJsonWithRetry(path, errorMessage)
        .then((data) => {
            if (ttl > 0) cache.set(key, { data, ts: Date.now() });
            return data;
        })
        .finally(() => inFlight.delete(key));

    inFlight.set(key, request);
    return request;
};

/** Devuelve los datos cacheados (si siguen vigentes) de forma síncrona. */
export const peekCache = (key) => {
    const hit = cache.get(key);
    return hit && Date.now() - hit.ts < CACHE_TTL_MS ? hit.data : undefined;
};

export const invalidateCache = (key) => {
    if (key) cache.delete(key);
    else cache.clear();
};

// El perfil intenta el backend rápido (5 s) y si está dormido cae directo a Supabase.
export const getProfile = async () => {
    try {
        return await fetchJsonWithRetry('/profile', 'Error al cargar perfil', {
            retryDelays: [],
            timeoutMs: PROFILE_FAST_TIMEOUT_MS,
        });
    } catch {
        const { data, error } = await supabase
            .from('perfil')
            .select('*')
            .limit(1)
            .maybeSingle();
        if (error || !data) throw error || new Error('Error al cargar perfil');
        return {
            name: data.nombre || data.name,
            title: data.titulo || data.title,
            url_foto: data.url_foto || '',
            cv_url: data.cv_url || '',
            has_cv: Boolean(data.cv_url),
        };
    }
};
export const getProjects = () => cachedGet('projects', '/projects', 'Error al cargar proyectos');
export const getExperience = () => cachedGet('experience', '/experience', 'Error al cargar experiencia');
export const getEducation = () => cachedGet('education', '/education', 'Error al cargar educación');

export const sendContactMessage = async ({ name, email, message }) => {
    try {
        const res = await fetch(`${API_URL}/contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, message })
        });
        const data = await res.json();
        if (res.ok) return data;
        throw new Error(data.message || 'Error del backend');
    } catch (err) {
        console.warn('Backend de contacto no disponible. Usando canal directo de Supabase y Formspree...', err.message);

        // 1. Guardar en Supabase directamente
        try {
            await supabase.from('mensajes_contacto').insert([
                {
                    nombre: name.trim(),
                    email: email.trim(),
                    mensaje: message.trim(),
                    created_at: new Date().toISOString()
                }
            ]);
        } catch (dbErr) {
            console.warn('No se pudo guardar mensaje en Supabase:', dbErr);
        }

        // 2. Enviar email por Formspree directamente a Daniela
        const formspreeRes = await fetch('https://formspree.io/f/xgojrjpb', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                _subject: `✨ Nuevo mensaje de ${name} en tu Portfolio`,
                name,
                email,
                message
            })
        });
        if (!formspreeRes.ok) {
            throw new Error('No se pudo enviar el mensaje. Por favor intenta nuevamente.', { cause: err });
        }
        return { success: true, message: '¡Mensaje enviado con éxito!' };
    }
};

// Notificación directa de Solicitud de CV a Daniela (Vía Formspree)
export const notifyOwnerCvRequest = async ({ name, email, company }) => {
    try {
        await fetch('https://formspree.io/f/xgojrjpb', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                _subject: `📄 ¡Alguien solicitó tu CV! (${name})`,
                nombre: name,
                email: email,
                empresa: company || 'No especificada',
                tipo: 'Solicitud de CV en Portfolio',
                fecha: new Date().toLocaleString('es-AR')
            })
        });
    } catch (err) {
        console.warn('Aviso de CV vía Formspree omitido:', err);
    }
};

// Fallback en caso de que el backend local no se haya iniciado o esté offline
const fallbackCvAccess = async ({ name, email, company }) => {
    try {
        const { data, error } = await supabase
            .from('perfil')
            .select('cv_url')
            .limit(1)
            .maybeSingle();

        if (error) throw error;
        if (!data?.cv_url) throw new Error('El currículum aún no ha sido cargado. Puedes subir el archivo PDF desde el Panel de Administración (#admin > Perfil).');

        // 1. Registrar la solicitud en Supabase (tabla 'solicitudes_cv')
        try {
            const { error: insertErr } = await supabase.from('solicitudes_cv').insert([
                {
                    nombre: name.trim(),
                    email: email.trim(),
                    empresa: company ? company.trim() : '',
                    created_at: new Date().toISOString()
                }
            ]);
            if (insertErr) {
                console.warn('Nota Supabase solicitudes_cv:', insertErr.message);
            }
        } catch (dbErr) {
            console.warn('Error en supabase insert solicitudes_cv:', dbErr);
        }

        // 2. Enviar aviso por correo a Daniela
        await notifyOwnerCvRequest({ name, email, company });

        return {
            success: true,
            cvUrl: data.cv_url,
            message: 'Acceso verificado.'
        };
    } catch (err) {
        throw new Error(err.message || 'No se pudo obtener el currículum.', { cause: err });
    }
};

// Solicitar Acceso al CV con Filtro Seguro
export const requestCvAccess = async ({ name, email, company, honeypot }) => {
    if (honeypot) {
        return { success: true, cvUrl: '', message: 'Acceso verificado.' };
    }

    try {
        const res = await fetch(`${API_URL}/cv/request`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, company, honeypot })
        });
        const data = await res.json();
        if (res.ok && data?.cvUrl) {
            // Enviar aviso también para asegurar recepción inmediata en bandeja
            notifyOwnerCvRequest({ name, email, company });
            return data;
        }
        if (res.status === 404) {
            console.warn('El backend local devolvió 404. Usando canal directo de Supabase...');
            return await fallbackCvAccess({ name, email, company });
        }
        throw new Error(data.message || 'Error al procesar la solicitud del currículum');
    } catch (err) {
        if (err.message && (err.message.includes('404') || err.message.includes('no encontrada') || err.message.includes('Failed to fetch') || err.message.includes('NetworkError') || err.message.includes('conectar con el servidor'))) {
            return await fallbackCvAccess({ name, email, company });
        }
        throw err;
    }
};

// Registrar Visita
export const recordVisit = async () => {
    try {
        await fetch(`${API_URL}/visits`, { method: 'POST' });
    } catch (error) {
        console.warn('No se pudo registrar la visita:', error.message);
    }
};

// Obtener Total de Visitas
export const getVisitStats = async () => {
    try {
        const res = await fetch(`${API_URL}/visits/stats`);
        if (!res.ok) throw new Error('Error al cargar visitas');
        const json = await res.json();
        return json.totalVisits ?? 0;
    } catch (error) {
        console.warn('No se pudo obtener estadísticas de visitas:', error.message);
        return null;
    }
};

// Helper genérico para peticiones protegidas
const authFetch = async (endpoint, options = {}, token) => {
    let res;
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    try {
        res = await fetch(`${API_URL}${path}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                ...options.headers,
            },
        });
    } catch (netErr) {
        throw new Error(`No se pudo conectar con el backend (${API_URL}). Asegúrate de que esté iniciado.`, { cause: netErr });
    }

    const text = await res.text();
    let json;
    try {
        json = JSON.parse(text);
    } catch {
        const stripped = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        if (res.status === 404) {
            throw new Error(`Ruta ${path} no encontrada (HTTP 404). Verifica que el backend en Render esté actualizado con el último despliegue.`);
        }
        throw new Error(`El servidor devolvió un error (HTTP ${res.status}): ${stripped.slice(0, 100)}`);
    }

    if (!res.ok) throw new Error(json.message || `Error del servidor (${res.status})`);
    return json.data;
};

// Toda escritura invalida la caché del recurso para que la próxima lectura traiga datos frescos.
const mutate = (cacheKey, endpoint, options, token) =>
    authFetch(endpoint, options, token).then((result) => {
        invalidateCache(cacheKey);
        return result;
    });

// Proyectos
export const createProject = (data, token) => mutate('projects', '/projects', { method: 'POST', body: JSON.stringify(data) }, token);
export const updateProject = (id, data, token) => mutate('projects', `/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token);
export const deleteProject = (id, token) => mutate('projects', `/projects/${id}`, { method: 'DELETE' }, token);

// Experiencia
export const createExperience = (data, token) => mutate('experience', '/experience', { method: 'POST', body: JSON.stringify(data) }, token);
export const updateExperience = (id, data, token) => mutate('experience', `/experience/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token);
export const deleteExperience = (id, token) => mutate('experience', `/experience/${id}`, { method: 'DELETE' }, token);

// Educación
export const createEducation = (data, token) => mutate('education', '/education', { method: 'POST', body: JSON.stringify(data) }, token);
export const updateEducation = (id, data, token) => mutate('education', `/education/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token);
export const deleteEducation = (id, token) => mutate('education', `/education/${id}`, { method: 'DELETE' }, token);

// Mensajes de contacto
export const getMessages = async (token) => {
    try {
        return await authFetch('/contact', { method: 'GET' }, token);
    } catch {
        const { data, error } = await supabase
            .from('mensajes_contacto')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
    }
};

export const deleteMessage = async (id, token) => {
    try {
        return await authFetch(`/contact/${id}`, { method: 'DELETE' }, token);
    } catch {
        const { error } = await supabase.from('mensajes_contacto').delete().eq('id', id);
        if (error) throw error;
        return { success: true };
    }
};

// Solicitudes de CV (Admin)
export const getCvRequests = async (token) => {
    try {
        return await authFetch('/cv/requests', { method: 'GET' }, token);
    } catch {
        const { data, error } = await supabase
            .from('solicitudes_cv')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
    }
};

export const deleteCvRequest = async (id, token) => {
    try {
        return await authFetch(`/cv/requests/${id}`, { method: 'DELETE' }, token);
    } catch {
        const { error } = await supabase.from('solicitudes_cv').delete().eq('id', id);
        if (error) throw error;
        return { success: true };
    }
};

// Perfil (Admin vía Backend con Service Role)
export const updateProfile = (data, token) => authFetch('/profile', { method: 'PUT', body: JSON.stringify(data) }, token);

