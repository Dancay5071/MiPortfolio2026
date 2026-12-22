import { useState, useEffect } from 'react';
import { getExperience, peekCache } from '../services/api';
import LoadError from './LoadError';
import GrimoireModal from './GrimoireModal';
import { splitDescription } from '../utils/text';

const ROMAN_NUMERALS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
];
const toRoman = (n) => ROMAN_NUMERALS[n - 1] || String(n);

// Diccionario para interpretar meses en español
const MESES = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11 };

// Parser inteligente: convierte 'Mar 2026', '2021' o 'Actualidad' a fecha comparable
const parseFechaExperiencia = (fechaStr, esFin = false) => {
  if (!fechaStr) return esFin ? new Date(9999, 0, 1) : new Date(0);
  const s = String(fechaStr).toLowerCase().trim();

  // Si dice Actualidad o Presente
  if (s.includes('actual') || s.includes('presente')) {
    return new Date(9999, 0, 1);
  }

  // Formato "Mes AAAA"
  const matchMesAno = s.match(/([a-z]{3})[a-z]*[\s/-]+(\d{4})/i);
  if (matchMesAno) {
    const mes = MESES[matchMesAno[1].slice(0, 3)] ?? 0;
    const ano = parseInt(matchMesAno[2], 10);
    return new Date(ano, mes, 1);
  }

  // Formato solo año ej: "2024"
  const matchAno = s.match(/(\d{4})/);
  if (matchAno) {
    const ano = parseInt(matchAno[1], 10);
    return new Date(ano, esFin ? 11 : 0, 1);
  }

  return new Date(0);
};

// Formatea el rango visualmente
const formatRango = (inicio, fin) => {
  const i = inicio ? String(inicio).trim() : '';
  const f = fin ? String(fin).trim() : '';
  if (!i && !f) return 'S/F';
  if (!i) return f;
  if (!f || f.toLowerCase() === 'actualidad' || f.toLowerCase() === 'presente') {
    return `${i} · Actualidad`;
  }
  if (i === f) return i;
  return `${i} · ${f}`;
};


const mapExperiencia = (data) => ({
  id: data.id,
  empresa: data.empresa || 'Empresa Desconocida',
  cargo: data.cargo || 'Cargo Desconocido',
  fecha_inicio: data.fecha_inicio || data.fecha || '',
  fecha_fin: data.fecha_fin || null,
  rango: formatRango(data.fecha_inicio || data.fecha, data.fecha_fin),
  descripcion: data.descripcion || '',
  tecnologias: data.tecnologias
    ? data.tecnologias.split(',').map(t => t.trim()).filter(Boolean)
    : [],
  raw_tech: data.tecnologias || '',
});

function CelestialNode({ isFeatured, index }) {
  if (isFeatured) {
    // Sol radiante para el capítulo actual / destacado
    return (
      <span
        aria-hidden="true"
        className={[
          'relative z-10 w-9 h-9 rounded-full flex items-center justify-center shrink-0',
          'bg-grimoire-ivory dark:bg-grimoire-obsidian',
          'border border-grimoire-bronze/75 dark:border-grimoire-gold/80',
          'text-grimoire-bronze-dark dark:text-grimoire-gold',
          'shadow-[0_0_16px_rgba(156,122,68,0.28)] dark:shadow-[0_0_20px_rgba(212,180,131,0.38)]',
        ].join(' ')}
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.25" />
          <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
        </svg>
      </span>
    );
  }

  // Fases lunares alternadas para capítulos anteriores
  const isHalfMoon = index % 2 === 1;
  return (
    <span
      aria-hidden="true"
      className={[
        'relative z-10 w-8 h-8 ml-0.5 rounded-full flex items-center justify-center shrink-0',
        'bg-grimoire-ivory dark:bg-grimoire-obsidian',
        'border border-grimoire-bronze/45 dark:border-grimoire-gold/40',
        'text-grimoire-bronze-dark/85 dark:text-grimoire-gold/85',
        'transition-all duration-300 group-hover:border-grimoire-bronze dark:group-hover:border-grimoire-gold group-hover:scale-105',
      ].join(' ')}
    >
      {isHalfMoon ? (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4a8 8 0 0 0 0 16Z" fill="currentColor" />
        </svg>
      ) : (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 4.5a7.5 7.5 0 1 0 5 13 8 8 0 0 1-5-13Z" />
        </svg>
      )}
    </span>
  );
}

function SkeletonTimeline() {
  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-4 py-4">
      <div className="relative pl-12 sm:pl-14 space-y-6">
        <div
          aria-hidden="true"
          className="absolute left-[17px] top-4 bottom-4 w-px bg-grimoire-bronze/30 dark:bg-grimoire-gold/25"
        />
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="relative animate-pulse rounded-2xl border border-grimoire-bronze/25 dark:border-grimoire-gold/20 bg-grimoire-ivory/65 dark:bg-grimoire-obsidian/65 p-5 sm:p-6"
            style={{ animationDelay: `${i * 0.1}s` }}
            aria-hidden="true"
          >
            <div className="absolute -left-12 sm:-left-14 top-5 w-8 h-8 rounded-full bg-grimoire-bronze/25 dark:bg-grimoire-gold/20" />
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="h-3 w-40 bg-black/10 dark:bg-white/10 rounded-full" />
              {i === 0 && <div className="h-5 w-20 bg-black/10 dark:bg-white/10 rounded-full" />}
            </div>
            <div className="h-5 w-4/5 bg-black/10 dark:bg-white/10 rounded mb-2" />
            <div className="h-3.5 w-1/3 bg-black/10 dark:bg-white/5 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

function GrimoireExperienceView({ data }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const selected = selectedIndex !== null ? data[selectedIndex] : null;

  const parsedDescription = splitDescription(selected?.descripcion);
  const selectedChapter =
    selectedIndex !== null ? `Capítulo ${toRoman(data.length - selectedIndex)}` : '';

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-4">
      <div className="relative">
        {/* Eje vertical alquímico */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[17px] top-5 bottom-5 w-px"
          style={{
            background:
              'linear-gradient(to bottom, rgba(212,180,131,0.65) 0%, rgba(156,122,68,0.35) 65%, transparent 100%)',
          }}
        />

        <ol className="space-y-4 sm:space-y-5">
          {data.map((exp, index) => {
            const chapterNum = toRoman(data.length - index);
            const isCurrent = exp.rango.toLowerCase().includes('actualidad');
            const isFeatured = isCurrent || index === 0;
            const displayPeriod = isCurrent
              ? (exp.fecha_inicio ? String(exp.fecha_inicio).trim() : '')
              : (exp.rango && exp.rango !== 'S/F' ? exp.rango : '');

            return (
              <li key={exp.id} className="group relative flex items-start gap-4 sm:gap-6">
                <div className="pt-5">
                  <CelestialNode isFeatured={isFeatured} index={index} />
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`Leer Capítulo ${chapterNum}: ${exp.cargo} en ${exp.empresa}`}
                  className={[
                    'flex-1 text-left cursor-pointer rounded-2xl transition-all duration-300',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500',
                    'motion-reduce:transition-none',
                    isFeatured
                      ? [
                          'p-5 sm:p-6 border',
                          'bg-grimoire-ivory/90 dark:bg-grimoire-obsidian/80',
                          'border-grimoire-bronze/60 hover:border-grimoire-bronze dark:border-grimoire-gold/50 dark:hover:border-grimoire-gold/85',
                          'shadow-[0_10px_30px_rgba(36,26,20,0.08)] hover:shadow-[0_14px_36px_rgba(36,26,20,0.14)]',
                          'dark:shadow-[0_0_28px_rgba(212,180,131,0.12)] dark:hover:shadow-[0_0_36px_rgba(212,180,131,0.22)]',
                        ].join(' ')
                      : [
                          'p-4 sm:p-5 border',
                          'bg-transparent hover:bg-grimoire-ivory/65 dark:hover:bg-grimoire-obsidian/55',
                          'border-transparent hover:border-grimoire-bronze/35 dark:hover:border-grimoire-gold/30',
                        ].join(' '),
                  ].join(' ')}
                >
                  {/* Cabecera: Capítulo + Fechas + Badge Actualidad */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-mono-hud text-[11px] tracking-[0.18em] uppercase text-grimoire-bronze-dark dark:text-grimoire-gold">
                      Capítulo {chapterNum}
                      {displayPeriod ? ` · ${displayPeriod}` : ''}
                    </span>

                    {isCurrent && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono-hud text-[11px] tracking-[0.14em] uppercase border border-grimoire-bronze/45 dark:border-grimoire-gold/45 bg-grimoire-bronze/10 dark:bg-grimoire-gold/10 text-grimoire-bronze-dark dark:text-grimoire-gold">
                        <span aria-hidden="true">☉</span>
                        Actualidad
                      </span>
                    )}
                  </div>

                  {/* Cargo (tipografía legible con minúsculas) */}
                  <h3
                    className={[
                      'font-sans-body font-semibold leading-snug tracking-tight transition-colors',
                      isFeatured
                        ? 'text-lg sm:text-xl text-stone-900 dark:text-grimoire-starlight group-hover:text-amber-900 dark:group-hover:text-grimoire-cream'
                        : 'text-base sm:text-lg text-stone-900 dark:text-grimoire-starlight/95 group-hover:text-amber-900 dark:group-hover:text-grimoire-cream',
                    ].join(' ')}
                  >
                    {exp.cargo}
                  </h3>

                  {/* Institución + Acción Leer capítulo */}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-stone-700 dark:text-indigo-200/80">
                      {exp.empresa}
                    </p>

                    <span
                      className={[
                        'inline-flex items-center gap-1.5 font-mono-hud text-[11px] tracking-[0.16em] uppercase',
                        'px-3 py-1 rounded-lg border transition-all duration-300',
                        isFeatured
                          ? 'border-grimoire-bronze/45 dark:border-grimoire-gold/40 bg-grimoire-bronze/10 dark:bg-grimoire-gold/10 text-grimoire-bronze-dark dark:text-grimoire-gold group-hover:bg-grimoire-bronze/20 dark:group-hover:bg-grimoire-gold/20'
                          : 'border-grimoire-bronze/25 dark:border-grimoire-gold/25 text-stone-700 dark:text-grimoire-gold/80 opacity-80 sm:opacity-65 group-hover:opacity-100 group-hover:border-grimoire-bronze/55 dark:group-hover:border-grimoire-gold/55',
                      ].join(' ')}
                    >
                      Leer capítulo ✧
                    </span>
                  </div>

                  {/* Stack / etiquetas si existen */}
                  {exp.tecnologias.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-black/10 dark:border-white/10 flex flex-wrap gap-1.5">
                      {exp.tecnologias.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="text-[11px] px-2.5 py-0.5 rounded-full bg-grimoire-bronze/10 dark:bg-white/5 border border-grimoire-bronze/25 dark:border-white/10 text-stone-800 dark:text-indigo-100/90"
                        >
                          {tech}
                        </span>
                      ))}
                      {exp.tecnologias.length > 4 && (
                        <span className="text-[11px] text-stone-600 dark:text-indigo-200/75 self-center">
                          +{exp.tecnologias.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <GrimoireModal
        isOpen={selected !== null}
        onClose={() => setSelectedIndex(null)}
        hasPrev={selectedIndex !== null && selectedIndex > 0}
        hasNext={selectedIndex !== null && selectedIndex < data.length - 1}
        onPrev={() => setSelectedIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
        onNext={() => setSelectedIndex((i) => (i !== null && i < data.length - 1 ? i + 1 : i))}
        categoryLabel={selectedChapter ? `${selectedChapter} · Experiencia Laboral` : 'Experiencia Laboral'}
        title={selected?.cargo}
        subtitle={selected?.empresa}
        period={selected?.rango}
        description={parsedDescription}
        tags={selected?.tecnologias || []}
      />
    </div>
  );
}

const sortExperiencia = (resData) =>
  (resData || []).map(mapExperiencia).sort((a, b) => {
    const finA = parseFechaExperiencia(a.fecha_fin, true).getTime();
    const finB = parseFechaExperiencia(b.fecha_fin, true).getTime();
    if (finB !== finA) return finB - finA;

    const inicioA = parseFechaExperiencia(a.fecha_inicio).getTime();
    const inicioB = parseFechaExperiencia(b.fecha_inicio).getTime();
    return inicioB - inicioA;
  });

export default function ExperienciaList({ isAdmin = false, onEdit, onDelete }) {
  // Si ya hay datos en caché (visita previa a la pestaña), se muestran al instante.
  const [data, setData] = useState(() => {
    const cached = peekCache('experience');
    return cached ? sortExperiencia(cached) : [];
  });
  const [loading, setLoading] = useState(() => !peekCache('experience'));
  const [error, setError] = useState(null);

  const fetchExperiencia = async (isBackground = false) => {
    if (!isBackground) {
      setLoading(true);
      setError(null);
    }
    try {
      const resData = await getExperience();
      setData(sortExperiencia(resData));
      setError(null);
    } catch (err) {
      console.error('Error al cargar experiencia desde la API:', err);
      setError('No se pudo cargar la experiencia laboral.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiencia(true);
  }, []);

  if (loading) return <SkeletonTimeline />;

  if (error) return <LoadError message={error} onRetry={() => fetchExperiencia(false)} />;

  if (data.length === 0) return (
    <div className="text-center text-indigo-400/30 text-sm py-10 tracking-widest">
      ◊ Sin registros
    </div>
  );

  if (!isAdmin) return <GrimoireExperienceView data={data} />;

  return (
    <div className="divide-y divide-amber-900/15 dark:divide-indigo-500/10">
      {data.map(exp => (
        <div
          key={exp.id}
          className="px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between hover:bg-amber-900/5 dark:hover:bg-indigo-500/5 transition-colors gap-3"
        >
          <div className="min-w-0">
            <h3 className="font-semibold text-ink text-sm">
              {exp.cargo}
              <span className="text-stone-500 dark:text-indigo-400/50 mx-1.5 font-light">en</span>
              {exp.empresa}
            </h3>
            <p className="text-xs text-stone-600 dark:text-indigo-300/50 mt-1 truncate max-w-md tracking-wide">
              <span className="text-amber-700/60 dark:text-indigo-400/30 mr-1.5" aria-hidden="true">◊</span>
              {exp.rango}
              {exp.descripcion && (
                <span className="text-stone-500 dark:text-indigo-400/30"> · {exp.descripcion.substring(0, 55)}…</span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              className="px-3 py-1.5 text-[10px] font-sans-body tracking-[0.15em] uppercase text-grimoire-ink dark:text-indigo-200/90 bg-grimoire-bronze/15 dark:bg-indigo-950/40 hover:bg-grimoire-bronze/25 dark:hover:bg-indigo-900/50 border border-grimoire-bronze/40 dark:border-indigo-400/25 hover:border-grimoire-bronze/75 dark:hover:border-indigo-300/60 rounded-lg transition-all duration-150 active:scale-95 cursor-pointer shadow-sm"
              onClick={() => onEdit(exp)}
              type="button"
            >
              Editar ◊
            </button>
            <button
              className="px-3 py-1.5 text-[10px] font-sans-body tracking-[0.15em] uppercase text-rose-800 dark:text-rose-300/80 bg-rose-700/10 dark:bg-rose-950/20 hover:bg-rose-700/20 dark:hover:bg-rose-900/40 border border-rose-700/30 dark:border-rose-500/20 hover:border-rose-700/55 dark:hover:border-rose-400/50 rounded-lg transition-all duration-150 active:scale-95 cursor-pointer shadow-sm"
              onClick={() => onDelete(exp.id)}
              type="button"
            >
              Eliminar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
