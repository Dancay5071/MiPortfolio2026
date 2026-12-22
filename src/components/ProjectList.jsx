import { useState, useEffect } from 'react';
import { getProjects, peekCache } from '../services/api';
import LoadError from './LoadError';
import TarotProjectCard, { FeaturedTarotProject } from './TarotProjectCard';
import TarotProjectModal from './TarotProjectModal';

//Mapeo de datos
const mapProyecto = (data) => ({
  id: data.id,
  title: data.title || 'Proyecto Sin Nombre',
  category: data.category || 'other',
  description: data.description || 'Sin descripción',
  tech_stack: data.tech_stack
    ? data.tech_stack.split(',').map(t => t.trim()).filter(Boolean)
    : [],
  raw_tech: data.tech_stack || '',
  demo_url: data.demo_url || '',
  github_url: data.github_url || '',
  image_url: data.image_url || '',
});

//Fallback de imagen por categoría
const CATEGORY_FALLBACK = {
  Minijuegos: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=600&h=400',
  Android: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600&h=400',
  'Aplicaciones Web': 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600&h=400',
  'Aplicaciones de Escritorio': 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600&h=400',
  other: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600&h=400',
};

const getImgUrl = (p) =>
  p.image_url || CATEGORY_FALLBACK[p.category] || CATEGORY_FALLBACK.other;

// Íconos de categoría (listado admin)
const CATEGORY_GLYPHS = {
  Minijuegos: '○',
  Android: '◉',
  'Aplicaciones Web': '◊',
  'Aplicaciones de Escritorio': '◈',
  other: '·',
};

function SkeletonGrid() {
  return (
    <div className="w-full space-y-8 py-4 animate-pulse" aria-hidden="true">
      {/* Skeleton Arcano Mayor */}
      <div className="rounded-3xl p-2.5 border border-grimoire-bronze/25 dark:border-grimoire-gold/20 bg-grimoire-ivory/70 dark:bg-grimoire-obsidian/70">
        <div className="rounded-2xl border border-grimoire-bronze/15 dark:border-grimoire-gold/15 p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 aspect-[16/10] rounded-t-[2.25rem] rounded-b-xl bg-black/10 dark:bg-white/5" />
          <div className="lg:col-span-6 space-y-3">
            <div className="h-3 w-32 bg-black/10 dark:bg-white/10 rounded-full" />
            <div className="h-7 w-3/4 bg-black/10 dark:bg-white/10 rounded" />
            <div className="h-3.5 w-full bg-black/10 dark:bg-white/5 rounded" />
            <div className="h-3.5 w-4/5 bg-black/10 dark:bg-white/5 rounded" />
            <div className="flex gap-2 pt-3">
              <div className="h-8 w-24 bg-black/10 dark:bg-white/10 rounded-xl" />
              <div className="h-8 w-24 bg-black/10 dark:bg-white/10 rounded-xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Skeleton Tirada de Cartas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl p-2 border border-grimoire-bronze/25 dark:border-grimoire-gold/20 bg-grimoire-ivory/70 dark:bg-grimoire-obsidian/70"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="rounded-xl border border-grimoire-bronze/15 dark:border-grimoire-gold/15 p-4 flex flex-col gap-3">
              <div className="flex justify-between">
                <div className="h-3 w-12 bg-black/10 dark:bg-white/10 rounded-full" />
                <div className="h-3 w-16 bg-black/10 dark:bg-white/10 rounded-full" />
              </div>
              <div className="aspect-[4/3] rounded-t-[2.5rem] rounded-b-lg bg-black/10 dark:bg-white/5" />
              <div className="space-y-2 px-2">
                <div className="h-4 w-3/4 mx-auto bg-black/10 dark:bg-white/10 rounded" />
                <div className="h-3 w-full bg-black/10 dark:bg-white/5 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const FILTERS = [
  { id: 'all', label: 'Todos', glyph: '·' },
  { id: 'Minijuegos', label: 'Juegos', glyph: '○' },
  { id: 'Android', label: 'Android', glyph: '◉' },
  { id: 'Aplicaciones Web', label: 'Web', glyph: '◊' },
  { id: 'Aplicaciones de Escritorio', label: 'Desktop', glyph: '◈' },
];

function FilterBar({ activeFilter, onFilter, data }) {
  const counts = data.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});

  // Solo mostrar categorías que tengan al menos un proyecto (evita pestañas vacías)
  const visibleFilters = FILTERS.filter(
    (f) => f.id === 'all' || (counts[f.id] || 0) > 0
  );

  if (visibleFilters.length <= 2) return null;

  return (
    <div
      className="flex flex-wrap justify-center gap-2.5 sm:gap-3 mb-8 shrink-0"
      role="group"
      aria-label="Filtrar proyectos por categoría"
    >
      {visibleFilters.map((f) => {
        const isActive = activeFilter === f.id;
        const count = f.id === 'all' ? data.length : counts[f.id] || 0;
        return (
          <button
            key={f.id}
            onClick={() => onFilter(f.id)}
            type="button"
            aria-current={isActive ? 'true' : undefined}
            className={[
              'group cursor-pointer rounded-full px-4 py-1.5',
              'font-mono-hud text-[11px] font-medium tracking-[0.16em] uppercase',
              'inline-flex items-center gap-2 border transition-all duration-300',
              isActive
                ? 'border-grimoire-bronze/75 dark:border-grimoire-gold/70 bg-grimoire-bronze/15 dark:bg-grimoire-gold/15 text-stone-950 dark:text-grimoire-cream shadow-sm dark:shadow-[0_0_16px_rgba(212,180,131,0.18)]'
                : 'border-grimoire-bronze/25 dark:border-grimoire-gold/20 bg-transparent text-stone-700 hover:text-stone-950 hover:border-grimoire-bronze/55 dark:text-indigo-200/75 dark:hover:text-grimoire-starlight dark:hover:border-grimoire-gold/45',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500',
            ].join(' ')}
          >
            <span aria-hidden="true" className="text-xs text-grimoire-bronze-dark dark:text-grimoire-gold">
              {f.glyph}
            </span>
            <span>{f.label}</span>
            <span className="opacity-65">· {count}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function ProjectList({ isAdmin = false, onEdit, onDelete }) {
  // Si ya hay datos en caché (visita previa a la pestaña), se muestran al instante.
  const [data, setData] = useState(() => (peekCache('projects') || []).map(mapProyecto));
  const [loading, setLoading] = useState(() => !peekCache('projects'));
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedIndex, setSelectedIndex] = useState(null);

  const fetchProyectos = async (isBackground = false) => {
    if (!isBackground) {
      setLoading(true);
      setError(null);
    }
    try {
      const resData = await getProjects();

      const mapped = (resData || []).map(mapProyecto);
      setData(mapped);
      setError(null);
    } catch (err) {
      console.error('Error al cargar proyectos desde la API:', err);
      setError('No se pudieron cargar los proyectos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProyectos(true);
  }, []);

  const filteredData = activeFilter === 'all' ? data : data.filter(p => p.category === activeFilter);

  if (loading) return <SkeletonGrid />;

  if (error) return <LoadError message={error} onRetry={() => fetchProyectos(false)} />;

  if (!isAdmin) {
    const selected = selectedIndex !== null ? filteredData[selectedIndex] : null;
    const projectLinks = selected
      ? [
          selected.demo_url ? { label: 'Ver Demo', href: selected.demo_url } : null,
          selected.github_url ? { label: 'Ver Código', href: selected.github_url } : null,
        ].filter(Boolean)
      : [];

    const showFeatured = activeFilter === 'all' && filteredData.length >= 2;
    const featuredProject = showFeatured ? filteredData[0] : null;
    const spreadProjects = showFeatured ? filteredData.slice(1) : filteredData;
    const spreadGridCols =
      spreadProjects.length === 2
        ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto w-full'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 w-full';

    return (
      <div className="flex-1 w-full flex flex-col">
        <FilterBar
          activeFilter={activeFilter}
          data={data}
          onFilter={(cat) => {
            setActiveFilter(cat);
            setSelectedIndex(null);
          }}
        />

        {filteredData.length === 0 ? (
          <div className="text-center text-stone-500 dark:text-indigo-300/35 font-mono-hud text-xs tracking-[0.22em] uppercase py-10 w-full">
            <span aria-hidden="true" className="block text-2xl mb-3 text-stone-400 dark:text-indigo-300/20">◊</span>
            Sin proyectos en esta categoría
          </div>
        ) : (
          <div className="space-y-8 mt-1">
            {featuredProject && (
              <FeaturedTarotProject
                category={featuredProject.category}
                title={featuredProject.title}
                description={featuredProject.description}
                imageUrl={getImgUrl(featuredProject)}
                tags={featuredProject.tech_stack}
                demoUrl={featuredProject.demo_url}
                githubUrl={featuredProject.github_url}
                onOpenModal={() => setSelectedIndex(0)}
              />
            )}

            {spreadProjects.length > 0 && (
              <div className={`grid ${spreadGridCols} gap-6 items-stretch`}>
                {spreadProjects.map((p, idx) => {
                  const realIndex = showFeatured ? idx + 1 : idx;
                  return (
                    <TarotProjectCard
                      key={p.id}
                      index={realIndex}
                      category={p.category}
                      title={p.title}
                      description={p.description}
                      imageUrl={getImgUrl(p)}
                      tags={p.tech_stack}
                      hasDemo={Boolean(p.demo_url)}
                      onClick={() => setSelectedIndex(realIndex)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        <TarotProjectModal
          isOpen={selected !== null}
          onClose={() => setSelectedIndex(null)}
          hasPrev={selectedIndex !== null && selectedIndex > 0}
          hasNext={selectedIndex !== null && selectedIndex < filteredData.length - 1}
          onPrev={() => setSelectedIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
          onNext={() => setSelectedIndex((i) => (i !== null && i < filteredData.length - 1 ? i + 1 : i))}
          index={selectedIndex ?? 0}
          category={selected?.category || 'Proyecto'}
          title={selected?.title}
          description={selected?.description}
          tags={selected?.tech_stack || []}
          imageUrl={selected ? getImgUrl(selected) : ''}
          links={projectLinks}
        />
      </div>
    );
  }

  return (
    <div className="divide-y divide-amber-900/15 dark:divide-indigo-500/10">
      {data.map(p => (
        <div
          key={p.id}
          className="px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between hover:bg-amber-900/5 dark:hover:bg-indigo-500/5 transition-colors gap-3"
        >
          <div className="min-w-0">
            <h3 className="font-semibold text-ink text-sm flex items-center gap-2 flex-wrap">
              {p.title}
              <span className="px-1.5 py-0.5 text-[9px] uppercase tracking-widest text-stone-600 dark:text-indigo-300/60 font-light before:content-['['] after:content-[']'] before:text-amber-800/40 dark:before:text-indigo-500/30 after:text-amber-800/40 dark:after:text-indigo-500/30 before:mr-1 after:ml-1">
                {CATEGORY_GLYPHS[p.category] || '·'} {p.category}
              </span>
            </h3>
            <p className="text-xs text-stone-600 dark:text-indigo-300/50 mt-1 truncate max-w-md tracking-wide">
              <span className="text-amber-700/60 dark:text-indigo-400/30 mr-1.5" aria-hidden="true">◊</span>
              {p.description && (
                <span>{p.description.substring(0, 55)}…</span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              className="px-3 py-1.5 text-[10px] font-sans-body tracking-[0.15em] uppercase text-violet-900 dark:text-indigo-200/90 bg-violet-700/10 dark:bg-indigo-950/40 hover:bg-violet-700/20 dark:hover:bg-indigo-900/50 border border-violet-700/30 dark:border-indigo-400/25 hover:border-violet-700/60 dark:hover:border-indigo-300/60 rounded-lg transition-all duration-150 active:scale-95 cursor-pointer shadow-sm"
              onClick={() => onEdit(p)}
              type="button"
            >
              Editar ◊
            </button>
            <button
              className="px-3 py-1.5 text-[10px] font-sans-body tracking-[0.15em] uppercase text-rose-800 dark:text-rose-300/80 bg-rose-700/10 dark:bg-rose-950/20 hover:bg-rose-700/20 dark:hover:bg-rose-900/40 border border-rose-700/30 dark:border-rose-500/20 hover:border-rose-700/55 dark:hover:border-rose-400/50 rounded-lg transition-all duration-150 active:scale-95 cursor-pointer shadow-sm"
              onClick={() => onDelete(p.id)}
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
