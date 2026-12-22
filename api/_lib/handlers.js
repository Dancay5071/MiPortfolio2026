import { getSupabaseAdmin } from './supabaseAdmin.js';
import { requireAuth } from './auth.js';

const FORMSPREE_URL = process.env.FORMSPREE_URL || 'https://formspree.io/f/xgojrjpb';
const BOT_UA_REGEX = /bot|crawler|spider|headless|puppeteer|playwright|lighthouse|curl|wget/i;

const getClientIp = (req) => {
  const xff = req.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
};

const getBody = (req) => {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
};

const sendJson = (res, status, payload, { cacheSeconds = 0 } = {}) => {
  if (cacheSeconds > 0) {
    res.setHeader(
      'Cache-Control',
      `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds * 5}`
    );
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }
  return res.status(status).json(payload);
};

// ─── PERFIL ──────────────────────────────────────────────
export async function handleProfile(req, res) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('perfil')
      .select('*')
      .order('id', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) throw error;

    const normalized = data
      ? {
          id: data.id,
          name: data.nombre || 'Daniela Cabrera',
          title: data.titulo || 'Técnica en Programación & Desarrolladora de Software',
          description: data.descripcion || '',
          url_foto: data.avatar_url || '',
          cv_url: data.cv_url || '',
          has_cv: Boolean(data.cv_url),
        }
      : null;

    return sendJson(res, 200, { success: true, data: normalized }, { cacheSeconds: 60 });
  }

  if (req.method === 'PUT') {
    await requireAuth(req);
    const body = getBody(req);

    const dbPayload = {
      nombre: String(body.name || body.nombre || 'Daniela Cabrera').trim(),
      titulo: String(body.title || body.titulo || '').trim(),
      descripcion: String(body.description ?? body.descripcion ?? '').trim(),
      avatar_url: String(body.url_foto ?? body.avatar_url ?? '').trim(),
      cv_url: String(body.cv_url ?? '').trim(),
    };

    const { data: existing } = await supabase
      .from('perfil')
      .select('id')
      .order('id', { ascending: true })
      .limit(1)
      .maybeSingle();

    const query = existing?.id
      ? supabase.from('perfil').update(dbPayload).eq('id', existing.id).select().single()
      : supabase.from('perfil').insert([dbPayload]).select().single();

    const { data, error } = await query;
    if (error) throw error;

    return sendJson(res, 200, {
      success: true,
      data: {
        id: data.id,
        name: data.nombre,
        title: data.titulo,
        description: data.descripcion || '',
        url_foto: data.avatar_url || '',
        cv_url: data.cv_url || '',
        has_cv: Boolean(data.cv_url),
      },
    });
  }

  return sendJson(res, 405, { success: false, message: 'Método no permitido' });
}

// ─── PROYECTOS ───────────────────────────────────────────
export async function handleProjects(req, res, id) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET' && !id) {
    const { data, error } = await supabase
      .from('proyectos')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return sendJson(res, 200, { success: true, count: data.length, data }, { cacheSeconds: 60 });
  }

  if (req.method === 'POST' && !id) {
    await requireAuth(req);
    const b = getBody(req);
    const payload = {
      title: String(b.title || 'Proyecto Sin Nombre').trim(),
      category: String(b.category || b.categoria || 'Aplicaciones Web').trim(),
      categoria: String(b.category || b.categoria || 'Aplicaciones Web').trim(),
      description: String(b.description || '').trim(),
      github_url: String(b.github_url || '').trim(),
      demo_url: String(b.demo_url || '').trim(),
      tech_stack: String(b.tech_stack || '').trim(),
      image_url: String(b.image_url || '').trim(),
    };
    const { data, error } = await supabase.from('proyectos').insert([payload]).select().single();
    if (error) throw error;
    return sendJson(res, 201, { success: true, data });
  }

  if (req.method === 'PUT' && id) {
    await requireAuth(req);
    const b = getBody(req);
    const payload = {
      title: String(b.title || 'Proyecto Sin Nombre').trim(),
      category: String(b.category || b.categoria || 'Aplicaciones Web').trim(),
      categoria: String(b.category || b.categoria || 'Aplicaciones Web').trim(),
      description: String(b.description || '').trim(),
      github_url: String(b.github_url || '').trim(),
      demo_url: String(b.demo_url || '').trim(),
      tech_stack: String(b.tech_stack || '').trim(),
      image_url: String(b.image_url || '').trim(),
    };
    const { data, error } = await supabase
      .from('proyectos')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return sendJson(res, 200, { success: true, data });
  }

  if (req.method === 'DELETE' && id) {
    await requireAuth(req);
    const { error } = await supabase.from('proyectos').delete().eq('id', id);
    if (error) throw error;
    return sendJson(res, 200, { success: true, data: { id } });
  }

  return sendJson(res, 405, { success: false, message: 'Método no permitido' });
}

// ─── EXPERIENCIA ─────────────────────────────────────────
export async function handleExperience(req, res, id) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET' && !id) {
    const { data, error } = await supabase
      .from('experiencia')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return sendJson(res, 200, { success: true, count: data.length, data }, { cacheSeconds: 60 });
  }

  if (req.method === 'POST' && !id) {
    await requireAuth(req);
    const b = getBody(req);
    const payload = {
      empresa: String(b.empresa || '').trim(),
      cargo: String(b.cargo || '').trim(),
      descripcion: String(b.descripcion || '').trim(),
      fecha_inicio: String(b.fecha_inicio || '').trim(),
      fecha_fin: b.fecha_fin ? String(b.fecha_fin).trim() : null,
      tecnologias: String(b.tecnologias || '').trim(),
    };
    const { data, error } = await supabase.from('experiencia').insert([payload]).select().single();
    if (error) throw error;
    return sendJson(res, 201, { success: true, data });
  }

  if (req.method === 'PUT' && id) {
    await requireAuth(req);
    const b = getBody(req);
    const payload = {
      empresa: String(b.empresa || '').trim(),
      cargo: String(b.cargo || '').trim(),
      descripcion: String(b.descripcion || '').trim(),
      fecha_inicio: String(b.fecha_inicio || '').trim(),
      fecha_fin: b.fecha_fin ? String(b.fecha_fin).trim() : null,
      tecnologias: String(b.tecnologias || '').trim(),
    };
    const { data, error } = await supabase
      .from('experiencia')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return sendJson(res, 200, { success: true, data });
  }

  if (req.method === 'DELETE' && id) {
    await requireAuth(req);
    const { error } = await supabase.from('experiencia').delete().eq('id', id);
    if (error) throw error;
    return sendJson(res, 200, { success: true, data: { id } });
  }

  return sendJson(res, 405, { success: false, message: 'Método no permitido' });
}

// ─── EDUCACIÓN ───────────────────────────────────────────
export async function handleEducation(req, res, id) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET' && !id) {
    const { data, error } = await supabase
      .from('educacion')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return sendJson(res, 200, { success: true, count: data.length, data }, { cacheSeconds: 60 });
  }

  if (req.method === 'POST' && !id) {
    await requireAuth(req);
    const b = getBody(req);
    const titulo = String(b.titulo || '').trim();
    const tipo = String(b.color_badge || b.tipo || 'Curso').trim();
    const payload = {
      institucion: String(b.institucion || '').trim(),
      titulo,
      siglas: String(b.siglas || titulo.substring(0, 2).toUpperCase()).trim(),
      tipo,
      color_badge: tipo,
      fecha_inicio: b.fecha_inicio ? String(b.fecha_inicio).trim() : null,
      fecha_fin: b.fecha_fin ? String(b.fecha_fin).trim() : null,
      descripcion: b.descripcion ? String(b.descripcion).trim() : null,
    };
    const { data, error } = await supabase.from('educacion').insert([payload]).select().single();
    if (error) throw error;
    return sendJson(res, 201, { success: true, data });
  }

  if (req.method === 'PUT' && id) {
    await requireAuth(req);
    const b = getBody(req);
    const titulo = String(b.titulo || '').trim();
    const tipo = String(b.color_badge || b.tipo || 'Curso').trim();
    const payload = {
      institucion: String(b.institucion || '').trim(),
      titulo,
      siglas: String(b.siglas || titulo.substring(0, 2).toUpperCase()).trim(),
      tipo,
      color_badge: tipo,
      fecha_inicio: b.fecha_inicio ? String(b.fecha_inicio).trim() : null,
      fecha_fin: b.fecha_fin ? String(b.fecha_fin).trim() : null,
      descripcion: b.descripcion ? String(b.descripcion).trim() : null,
    };
    const { data, error } = await supabase
      .from('educacion')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return sendJson(res, 200, { success: true, data });
  }

  if (req.method === 'DELETE' && id) {
    await requireAuth(req);
    const { error } = await supabase.from('educacion').delete().eq('id', id);
    if (error) throw error;
    return sendJson(res, 200, { success: true, data: { id } });
  }

  return sendJson(res, 405, { success: false, message: 'Método no permitido' });
}

// ─── VISITAS ─────────────────────────────────────────────
export async function handleVisits(req, res, subroute) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET' && subroute === 'stats') {
    const { count, error } = await supabase
      .from('visitas')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;
    return sendJson(res, 200, { success: true, totalVisits: count ?? 0 }, { cacheSeconds: 30 });
  }

  if (req.method === 'POST' && !subroute) {
    const ua = String(req.headers?.['user-agent'] || '');
    const ip = getClientIp(req);

    // Ignorar bots, navegadores headless y pruebas locales en el servidor también
    if (!ua || BOT_UA_REGEX.test(ua) || /^(127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/.test(ip)) {
      return sendJson(res, 200, { success: true, skipped: true });
    }

    const { error } = await supabase.from('visitas').insert([{ ip, user_agent: ua }]);
    if (error) throw error;
    return sendJson(res, 201, { success: true });
  }

  return sendJson(res, 405, { success: false, message: 'Método no permitido' });
}

// ─── CONTACTO ────────────────────────────────────────────
export async function handleContact(req, res, id) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'POST' && !id) {
    const { name, email, message } = getBody(req);
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return sendJson(res, 400, { success: false, message: 'Todos los campos son obligatorios.' });
    }

    const { error } = await supabase.from('mensajes_contacto').insert([
      {
        nombre: name.trim(),
        email: email.trim(),
        mensaje: message.trim(),
        created_at: new Date().toISOString(),
      },
    ]);
    if (error) throw error;

    // Aviso por Formspree (no bloquea el éxito si Formspree falla)
    try {
      await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `✨ Nuevo mensaje de ${name.trim()} en tu Portfolio`,
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        }),
      });
    } catch {
      // Silenciar fallo externo si ya quedó guardado en Supabase
    }

    return sendJson(res, 201, { success: true, message: '¡Mensaje enviado con éxito!' });
  }

  if (req.method === 'GET' && !id) {
    await requireAuth(req);
    const { data, error } = await supabase
      .from('mensajes_contacto')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return sendJson(res, 200, { success: true, data });
  }

  if (req.method === 'DELETE' && id) {
    await requireAuth(req);
    const { error } = await supabase.from('mensajes_contacto').delete().eq('id', id);
    if (error) throw error;
    return sendJson(res, 200, { success: true, data: { id } });
  }

  return sendJson(res, 405, { success: false, message: 'Método no permitido' });
}

// ─── CV (SOLICITUDES) ────────────────────────────────────
export async function handleCv(req, res, action, id) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'POST' && action === 'request') {
    const { name, email, company, honeypot } = getBody(req);
    if (honeypot) {
      return sendJson(res, 200, { success: true, cvUrl: '', message: 'Acceso verificado.' });
    }
    if (!name?.trim() || !email?.trim()) {
      return sendJson(res, 400, { success: false, message: 'Nombre y correo son obligatorios.' });
    }

    const { data: perfil, error: perfilErr } = await supabase
      .from('perfil')
      .select('cv_url')
      .order('id', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (perfilErr) throw perfilErr;
    if (!perfil?.cv_url) {
      return sendJson(res, 404, {
        success: false,
        message: 'El currículum aún no ha sido cargado desde el Panel de Administración.',
      });
    }

    await supabase.from('solicitudes_cv').insert([
      {
        nombre: name.trim(),
        email: email.trim(),
        empresa: company ? String(company).trim() : '',
        created_at: new Date().toISOString(),
      },
    ]);

    return sendJson(res, 200, {
      success: true,
      cvUrl: perfil.cv_url,
      message: 'Acceso verificado.',
    });
  }

  if (req.method === 'GET' && action === 'requests' && !id) {
    await requireAuth(req);
    const { data, error } = await supabase
      .from('solicitudes_cv')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return sendJson(res, 200, { success: true, data });
  }

  if (req.method === 'DELETE' && action === 'requests' && id) {
    await requireAuth(req);
    const { error } = await supabase.from('solicitudes_cv').delete().eq('id', id);
    if (error) throw error;
    return sendJson(res, 200, { success: true, data: { id } });
  }

  return sendJson(res, 405, { success: false, message: 'Método no permitido' });
}
