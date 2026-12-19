import { useState, useEffect } from 'react';
import { getExperience } from '../services/api';
import GrimoireBook from './GrimoireBook';
import GrimoireModal from './GrimoireModal';

const pathVariants = {
  hidden: { scaleY: 0, opacity: 0 },
  visible: {
    scaleY: 1,
    opacity: 1,
    transition: { duration: 1.4, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};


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

function DescripcionBlock({ text }) {
  if (!text) return null;

  const items = text
    .split(/-/)
    .map(s => s.trim())
    .filter(Boolean);

  if (items.length > 1) {
    return (
      <ul className="relative z-10 space-y-2.5 pl-1 mt-3" role="list">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5 leading-relaxed text-sm text-indigo-100/90 font-sans-body">
            <span className="text-amber-200/70 shrink-0 mt-0.5 text-xs drop-shadow-[0_0_5px_rgba(251,191,36,0.5)]" aria-hidden="true">◊</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p className="relative z-10 leading-relaxed text-indigo-100/90 text-sm mt-3 font-sans-body">
      {text}
    </p>
  );
}

function SkeletonTimeline() {
  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="min-h-[220px] rounded-r-xl rounded-l-sm border border-[#9C7A44]/25 dark:border-[#D4B483]/20 bg-[#E3D5BC]/50 dark:bg-[#131020]/70 animate-pulse flex overflow-hidden"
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

function TimelineItem({ exp, isLatest }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px 0px -100px 0px' });
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      ref={ref}
      className="relative group"
      variants={window.innerWidth < 768 ? {} : itemVariants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
    >
      <div
        className={`stellar-node${isLatest ? ' stellar-node--active' : ''}`}
        style={exp.rango.includes('Actualidad') && isLatest ? {
          borderColor: 'rgba(251, 191, 36, 0.6)',
          boxShadow: '0 0 15px rgba(217, 119, 6, 0.4)'
        } : undefined}
        aria-hidden="true"
      >
        {isLatest && <span className="stellar-node-aura" style={exp.rango.includes('Actualidad') ? { borderColor: 'rgba(251, 191, 36, 0.4)' } : undefined} />}
      </div>

      <div className="stellar-card">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <h3 className="font-serif text-xl text-indigo-50 leading-tight tracking-wide">
              {exp.cargo}
            </h3>

            <p className="flex items-center gap-1.5 text-sm text-indigo-200/90 font-medium">
              <span className="text-indigo-400/60 text-xs" aria-hidden="true">◊</span>
              {exp.empresa}
            </p>
          </div>

          <span
            className={[
              'self-start sm:self-auto shrink-0 text-[11px] tracking-wider whitespace-nowrap',
              exp.rango.includes('Actualidad')
                ? 'text-amber-200/90 before:content-["["] after:content-["]"] before:text-amber-500/40 after:text-amber-500/40 before:mr-1 after:ml-1'
                : 'text-indigo-200/85 before:content-["["] after:content-["]"] before:text-indigo-500/40 after:text-indigo-500/40 before:mr-1 after:ml-1'
            ].join(' ')}
            aria-label={`Período: ${exp.rango}`}
          >
            {exp.rango}
          </span>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="md:hidden mt-4 text-xs tracking-widest uppercase text-indigo-300/70 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0914] rounded-sm transition-colors hover:text-indigo-200"
          aria-expanded={isExpanded}
        >
          <span className="text-amber-200/90 drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]" aria-hidden="true">◊</span>
          {isExpanded ? 'Ocultar' : 'Revelar detalles'}
        </button>

        <div className="hidden md:block">
          <DescripcionBlock text={exp.descripcion} />
        </div>

        <div className="block md:hidden">
          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <DescripcionBlock text={exp.descripcion} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {exp.tecnologias.length > 0 && (
          <div className="relative z-10 flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-white/5">
            {exp.tecnologias.map((tech, idx) => (
              <span key={idx} className="mystic-tag">{tech}</span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function GrimoireExperienceView({ data }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const selected = selectedIndex !== null ? data[selectedIndex] : null;

  const parsedDescription = selected?.descripcion
    ? selected.descripcion
        .split(/\n|-/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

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

export default function ExperienciaList({ isAdmin = false, onEdit, onDelete }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchExperiencia = async (isBackground = false) => {
    if (!isBackground) {
      setLoading(true);
    }
    try {
      const resData = await getExperience();
      const mapped = (resData || []).map(mapExperiencia);
      const sorted = mapped.sort((a, b) => {
        const finA = parseFechaExperiencia(a.fecha_fin, true).getTime();
        const finB = parseFechaExperiencia(b.fecha_fin, true).getTime();
        if (finB !== finA) return finB - finA;

        const inicioA = parseFechaExperiencia(a.fecha_inicio).getTime();
        const inicioB = parseFechaExperiencia(b.fecha_inicio).getTime();
        return inicioB - inicioA;
      });

      setData(sorted);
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

  if (error) return (
    <div className="text-center text-indigo-400/50 text-sm py-10 tracking-widest">
      ◊ {error}
    </div>
  );

  if (data.length === 0) return (
    <div className="text-center text-indigo-400/30 text-sm py-10 tracking-widest">
      ◊ Sin registros
    </div>
  );

  if (!isAdmin) return <GrimoireExperienceView data={data} />;

  return (
    <div className="divide-y divide-indigo-500/10">
      {data.map(exp => (
        <div
          key={exp.id}
          className="px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between hover:bg-indigo-500/5 transition-colors gap-3"
        >
          <div className="min-w-0">
            <h3 className="font-semibold text-indigo-100 text-sm">
              {exp.cargo}
              <span className="text-indigo-400/50 mx-1.5 font-light">en</span>
              {exp.empresa}
            </h3>
            <p className="text-xs text-indigo-300/50 mt-1 truncate max-w-md tracking-wide">
              <span className="text-indigo-400/30 mr-1.5" aria-hidden="true">◊</span>
              {exp.rango}
              {exp.descripcion && (
                <span className="text-indigo-400/30"> · {exp.descripcion.substring(0, 55)}…</span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              className="px-3 py-1.5 text-[10px] font-sans-body tracking-[0.15em] uppercase text-indigo-200/90 bg-indigo-950/40 hover:bg-indigo-900/50 border border-indigo-400/25 hover:border-indigo-300/60 rounded-lg transition-all duration-150 active:scale-95 cursor-pointer shadow-sm hover:shadow-[0_0_12px_rgba(99,102,241,0.2)]"
              onClick={() => onEdit(exp)}
              type="button"
            >
              Editar ◊
            </button>
            <button
              className="px-3 py-1.5 text-[10px] font-sans-body tracking-[0.15em] uppercase text-rose-300/80 bg-rose-950/20 hover:bg-rose-900/40 border border-rose-500/20 hover:border-rose-400/50 rounded-lg transition-all duration-150 active:scale-95 cursor-pointer shadow-sm hover:shadow-[0_0_12px_rgba(244,63,94,0.15)]"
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
