import { useState, useEffect } from 'react';
import { getExperience, peekCache } from '../services/api';
import LoadError from './LoadError';
import GrimoireBook from './GrimoireBook';
import GrimoireModal from './GrimoireModal';
import { splitDescription } from '../utils/text';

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

function SkeletonTimeline() {
  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="min-h-[220px] rounded-r-xl rounded-l-sm border border-grimoire-bronze/25 dark:border-grimoire-gold/20 bg-grimoire-paper/50 dark:bg-grimoire-obsidian/70 animate-pulse flex overflow-hidden"
            style={{ animationDelay: `${i * 0.1}s` }}
            aria-hidden="true"
          >
            <div className="w-4 sm:w-5 bg-black/10 dark:bg-white/5 shrink-0" />
            <div className="flex-1 p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="h-3 w-24 bg-black/10 dark:bg-white/10 rounded-full" />
                <div className="h-4 w-14 bg-black/10 dark:bg-white/10 rounded-full" />
              </div>
              <div className="space-y-2.5 my-4">
                <div className="h-5 w-4/5 bg-black/10 dark:bg-white/10 rounded" />
                <div className="h-3.5 w-1/2 bg-black/10 dark:bg-white/5 rounded" />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-black/10 dark:border-white/10">
                <div className="h-3 w-24 bg-black/10 dark:bg-white/5 rounded-full" />
                <div className="flex gap-1.5">
                  <div className="h-4 w-12 bg-black/10 dark:bg-white/10 rounded" />
                  <div className="h-4 w-12 bg-black/10 dark:bg-white/10 rounded" />
                </div>
              </div>
            </div>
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

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
        {data.map((exp, index) => (
          <GrimoireBook
            key={exp.id}
            category="experiencia"
            categoryLabel="Experiencia"
            title={exp.cargo}
            subtitle={exp.empresa}
            period={exp.rango}
            tags={exp.tecnologias}
            onClick={() => setSelectedIndex(index)}
          />
        ))}
      </div>

      <GrimoireModal
        isOpen={selected !== null}
        onClose={() => setSelectedIndex(null)}
        hasPrev={selectedIndex !== null && selectedIndex > 0}
        hasNext={selectedIndex !== null && selectedIndex < data.length - 1}
        onPrev={() => setSelectedIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
        onNext={() => setSelectedIndex((i) => (i !== null && i < data.length - 1 ? i + 1 : i))}
        categoryLabel="Experiencia Laboral"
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
              className="px-3 py-1.5 text-[10px] font-sans-body tracking-[0.15em] uppercase text-violet-900 dark:text-indigo-200/90 bg-violet-700/10 dark:bg-indigo-950/40 hover:bg-violet-700/20 dark:hover:bg-indigo-900/50 border border-violet-700/30 dark:border-indigo-400/25 hover:border-violet-700/60 dark:hover:border-indigo-300/60 rounded-lg transition-all duration-150 active:scale-95 cursor-pointer shadow-sm"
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
