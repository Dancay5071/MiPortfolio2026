import { useState, useEffect, useMemo } from 'react';
import { getEducation, peekCache } from '../services/api';
import LoadError from './LoadError';
import {
  WeatheredDiploma,
  FormationCertificate,
  CourseRegistryItem,
} from './EducationArtifacts';

const MESES = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11 };

// Parser robusto de fechas
const parseFechaEducacion = (fechaStr) => {
  if (!fechaStr) return new Date(0);
  const s = String(fechaStr).toLowerCase().trim();

  if (s.includes('actual') || s.includes('presente') || s.includes('curso')) {
    return new Date(9999, 0, 1);
  }

  // Formato "Mes AAAA"
  const matchMesAno = s.match(/([a-z]{3})[a-z]*[\s/-]+(\d{4})/i);
  if (matchMesAno) {
    const mes = MESES[matchMesAno[1].slice(0, 3)] ?? 0;
    const ano = parseInt(matchMesAno[2], 10);
    return new Date(ano, mes, 1);
  }

  // Formato solo año
  const matchAno = s.match(/(\d{4})/);
  if (matchAno) {
    const ano = parseInt(matchAno[1], 10);
    return new Date(ano, 0, 1);
  }

  return new Date(0);
};

// Obtiene la fecha representativa
const getFechaRelevante = (item) => {
  if (item.fecha_fin && item.fecha_fin.trim() !== '') {
    return parseFechaEducacion(item.fecha_fin);
  }
  return parseFechaEducacion(item.fecha_inicio);
};

const formatRango = (fechaInicio, fechaFin) => {
  const inicio = fechaInicio ? String(fechaInicio).trim() : '';
  const fin = fechaFin ? String(fechaFin).trim() : '';
  if (!inicio && !fin) return 'S/F';
  if (!inicio) return fin;
  if (!fin) return `${inicio} – Actualidad`;
  if (inicio === fin) return inicio;
  return `${inicio} – ${fin}`;
};

const mapEducacion = (data) => {
  const titulo = data.titulo || 'Título Desconocido';
  const validTipos = ['Carrera', 'Formación Prof.', 'Curso'];
  return {
    id: data.id,
    institucion: data.institucion || 'Institución Desconocida',
    titulo,
    fecha_inicio: data.fecha_inicio || '',
    fecha_fin: data.fecha_fin || '',
    rango: formatRango(data.fecha_inicio, data.fecha_fin),
    siglas: data.siglas || titulo.substring(0, 2).toUpperCase(),
    color_badge: data.color_badge || 'indigo',
    tipo: validTipos.includes(data.color_badge) ? data.color_badge : 'Curso',
    descripcion: data.descripcion || '',
  };
};

// Badges del listado de administración
const ADMIN_BADGE = {
  Carrera: 'text-violet-800 border-violet-700/35 dark:text-violet-300 dark:border-violet-500/30',
  'Formación Prof.': 'text-fuchsia-800 border-fuchsia-700/35 dark:text-fuchsia-300 dark:border-fuchsia-500/30',
  Curso: 'text-indigo-800 border-indigo-700/35 dark:text-indigo-300 dark:border-indigo-500/30',
};
const getTheme = (tipo) => ({ adminBadge: ADMIN_BADGE[tipo] || ADMIN_BADGE.Curso });

// Orden cronológico: lo más reciente / en curso primero
const sortEducacion = (resData) =>
  (resData || []).map(mapEducacion).sort((a, b) => {
    const fechaB = getFechaRelevante(b).getTime();
    const fechaA = getFechaRelevante(a).getTime();
    if (fechaB !== fechaA) return fechaB - fechaA;
    const inicioB = parseFechaEducacion(b.fecha_inicio).getTime();
    const inicioA = parseFechaEducacion(a.fecha_inicio).getTime();
    return inicioB - inicioA;
  });

// ─── COMPONENTE PRINCIPAL DE EDUCACIÓN ───
export default function EducacionList({ isAdmin = false, onEdit, onDelete }) {
  // Si ya hay datos en caché (visita previa a la pestaña), se muestran al instante.
  const [data, setData] = useState(() => {
    const cached = peekCache('education');
    return cached ? sortEducacion(cached) : [];
  });
  const [loading, setLoading] = useState(() => !peekCache('education'));
  const [error, setError] = useState(null);

  const fetchEducacion = async (isBackground = false) => {
    if (!isBackground) {
      setLoading(true);
      setError(null);
    }
    try {
      const resData = await getEducation();
      setData(sortEducacion(resData));
      setError(null);
    } catch (err) {
      console.error('Error al cargar educación desde la API:', err);
      setError('No se pudo cargar la educación.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEducacion(true);
  }, []);

  // Segmentación por jerarquía académica
  const carreras = useMemo(() => data.filter((d) => d.tipo === 'Carrera'), [data]);
  const formacion = useMemo(() => data.filter((d) => d.tipo === 'Formación Prof.'), [data]);
  const cursos = useMemo(
    () => data.filter((d) => d.tipo !== 'Carrera' && d.tipo !== 'Formación Prof.'),
    [data]
  );

  // Skeletons de Carga jerárquicos (Diploma + Cédulas + Registro)
  if (loading) {
    return (
      <div className="w-full space-y-10 py-4 animate-pulse" aria-hidden="true">
        {/* Skeleton Diploma */}
        <div className="w-full rounded-lg border border-grimoire-ornament/35 bg-grimoire-paper/65 dark:bg-grimoire-paper/20 p-8 sm:p-10 flex flex-col items-center gap-3">
          <div className="h-3 w-44 bg-grimoire-ornament/30 rounded-full" />
          <div className="h-7 w-3/4 max-w-md bg-grimoire-ornament/35 rounded" />
          <div className="h-3.5 w-2/3 max-w-sm bg-grimoire-ornament/25 rounded" />
        </div>

        {/* Skeleton Cédulas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-grimoire-bronze/25 dark:border-grimoire-silver/20 bg-grimoire-ivory/65 dark:bg-grimoire-obsidian/65 p-5 flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-full bg-black/10 dark:bg-white/10 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-3/4 bg-black/10 dark:bg-white/10 rounded" />
                <div className="h-3 w-1/2 bg-black/10 dark:bg-white/5 rounded" />
              </div>
            </div>
          ))}
        </div>

        {/* Skeleton Registro de Cursos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="border-b border-grimoire-bronze/20 dark:border-grimoire-gold/15 pb-3.5 space-y-2">
              <div className="h-4 w-4/5 bg-black/10 dark:bg-white/10 rounded" />
              <div className="h-3 w-1/2 bg-black/10 dark:bg-white/5 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <LoadError message={error} onRetry={() => fetchEducacion(false)} />;
  }

  if (data.length === 0) {
    return (
      <div className="text-center text-indigo-400/30 text-sm py-10 tracking-widest font-mono-hud">
        ◊ Sin registros de educación
      </div>
    );
  }

  // ─── MODO ADMINISTRADOR ───
  if (isAdmin) {
    return (
      <div className="divide-y divide-amber-900/15 dark:divide-indigo-500/10">
        {data.map((edu) => {
          const theme = getTheme(edu?.tipo);
          return (
            <div
              key={edu.id}
              className="px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between hover:bg-amber-900/5 dark:hover:bg-indigo-500/5 transition-colors gap-3"
            >
              <div className="min-w-0">
                <h4 className="font-semibold text-ink text-sm flex items-center gap-2 flex-wrap">
                  {edu?.titulo || 'Sin título'}
                  <span className={`px-2 py-0.5 rounded-none border text-xs ${theme.adminBadge}`}>
                    {edu?.tipo || 'Curso'}
                  </span>
                </h4>
                <p className="text-xs text-stone-600 dark:text-indigo-300/50 mt-1 truncate max-w-md tracking-wide">
                  <span className="text-amber-700/60 dark:text-indigo-400/30 mr-1.5" aria-hidden="true">◊</span>
                  {edu?.institucion || '—'}
                  {edu?.rango && edu.rango !== 'S/F' && (
                    <span className="text-stone-500 dark:text-indigo-400/30"> · {edu.rango}</span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  className="px-3 py-1.5 text-[10px] font-sans-body tracking-[0.15em] uppercase text-grimoire-ink dark:text-indigo-200/90 bg-grimoire-bronze/15 dark:bg-indigo-950/40 hover:bg-grimoire-bronze/25 dark:hover:bg-indigo-900/50 border border-grimoire-bronze/40 dark:border-indigo-400/25 hover:border-grimoire-bronze/75 dark:hover:border-indigo-300/60 rounded-lg transition-all duration-150 active:scale-95 cursor-pointer shadow-sm"
                  onClick={() => onEdit(edu)}
                  type="button"
                >
                  Editar ◊
                </button>
                <button
                  className="px-3 py-1.5 text-[10px] font-sans-body tracking-[0.15em] uppercase text-rose-800 dark:text-rose-300/80 bg-rose-700/10 dark:bg-rose-950/20 hover:bg-rose-700/20 dark:hover:bg-rose-900/40 border border-rose-700/30 dark:border-rose-500/20 hover:border-rose-700/55 dark:hover:border-rose-400/50 rounded-lg transition-all duration-150 active:scale-95 cursor-pointer shadow-sm"
                  onClick={() => onDelete(edu?.id)}
                  type="button"
                >
                  Eliminar
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ─── MODO PÚBLICO (Jerarquía en 3 niveles) ───
  return (
    <div className="w-full space-y-12">
      {/* ─── NIVEL 1: CARRERAS (Diploma Antiguo Envejecido) ─── */}
      {carreras.length > 0 && (
        <section aria-labelledby="heading-carreras" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="text-grimoire-bronze-dark dark:text-grimoire-gold text-sm" aria-hidden="true">
              ◊
            </span>
            <h3
              id="heading-carreras"
              className="font-mono-hud text-xs md:text-sm text-stone-800 dark:text-grimoire-gold font-semibold tracking-[0.22em] uppercase"
            >
              Carreras
            </h3>
            <div className="flex-1 h-px bg-gradient-to-r from-grimoire-bronze/35 dark:from-grimoire-gold/30 to-transparent ml-2" />
          </div>

          <div
            className={
              carreras.length > 1
                ? 'grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch'
                : 'grid grid-cols-1 gap-8'
            }
          >
            {carreras.map((carrera, idx) => (
              <WeatheredDiploma
                key={carrera.id}
                titulo={carrera.titulo}
                institucion={carrera.institucion}
                rango={carrera.rango}
                descripcion={carrera.descripcion}
                variant={idx}
              />
            ))}
          </div>
        </section>
      )}

      {/* ─── NIVEL 2: FORMACIÓN PROFESIONAL (Cédulas Editoriales) ─── */}
      {formacion.length > 0 && (
        <section aria-labelledby="heading-formacion" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="text-grimoire-slate-dark dark:text-grimoire-silver text-sm" aria-hidden="true">
              ◊
            </span>
            <h3
              id="heading-formacion"
              className="font-mono-hud text-xs md:text-sm text-stone-800 dark:text-grimoire-silver font-semibold tracking-[0.22em] uppercase"
            >
              Formación Profesional
            </h3>
            <div className="flex-1 h-px bg-gradient-to-r from-grimoire-slate/35 dark:from-grimoire-silver/30 to-transparent ml-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            {formacion.map((fp) => (
              <FormationCertificate
                key={fp.id}
                titulo={fp.titulo}
                institucion={fp.institucion}
                rango={fp.rango}
                descripcion={fp.descripcion}
              />
            ))}
          </div>
        </section>
      )}

      {/* ─── NIVEL 3: CURSOS Y CERTIFICACIONES (Registro de Sellos) ─── */}
      {cursos.length > 0 && (
        <section aria-labelledby="heading-cursos" className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-grimoire-bronze-dark dark:text-grimoire-gold text-sm" aria-hidden="true">
              ◊
            </span>
            <h3
              id="heading-cursos"
              className="font-mono-hud text-xs md:text-sm text-stone-800 dark:text-grimoire-gold font-semibold tracking-[0.22em] uppercase"
            >
              Cursos & Certificaciones
            </h3>
            <div className="flex-1 h-px bg-gradient-to-r from-grimoire-bronze/35 dark:from-grimoire-gold/30 to-transparent ml-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
            {cursos.map((curso) => (
              <CourseRegistryItem
                key={curso.id}
                titulo={curso.titulo}
                institucion={curso.institucion}
                rango={curso.rango}
                descripcion={curso.descripcion}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
