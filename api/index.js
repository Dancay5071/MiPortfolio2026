import {
  handleProfile,
  handleProjects,
  handleExperience,
  handleEducation,
  handleVisits,
  handleContact,
  handleCv,
} from './_lib/handlers.js';

const getSegments = (req) => {
  // Soporta tanto rewrite (?route=projects/1) como ruta directa (/api/projects/1)
  const routeParam = req.query?.route;
  if (typeof routeParam === 'string' && routeParam.trim()) {
    return routeParam.split('/').filter(Boolean);
  }
  if (Array.isArray(routeParam) && routeParam.length > 0) {
    return routeParam.filter(Boolean);
  }
  const pathname = new URL(req.url || '/', 'http://localhost').pathname;
  return pathname
    .replace(/^\/api\/?/, '')
    .split('/')
    .filter(Boolean);
};

export default async function handler(req, res) {
  // Cabeceras CORS para desarrollo local o dominios propios
  const origin = req.headers?.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const [resource, seg1, seg2] = getSegments(req);

  try {
    switch (resource) {
      case 'health':
        return res.status(200).json({ success: true, runtime: 'vercel-serverless' });
      case 'profile':
        return await handleProfile(req, res);
      case 'projects':
        return await handleProjects(req, res, seg1);
      case 'experience':
        return await handleExperience(req, res, seg1);
      case 'education':
        return await handleEducation(req, res, seg1);
      case 'visits':
        return await handleVisits(req, res, seg1);
      case 'contact':
        return await handleContact(req, res, seg1);
      case 'cv':
        return await handleCv(req, res, seg1, seg2);
      default:
        return res.status(404).json({
          success: false,
          message: `Ruta /api/${[resource, seg1, seg2].filter(Boolean).join('/')} no encontrada.`,
        });
    }
  } catch (err) {
    const status = err?.statusCode || 500;
    console.error(`[API /${resource || ''}]`, err);
    return res.status(status).json({
      success: false,
      message: err?.message || 'Error interno del servidor.',
    });
  }
}
