
const CATEGORY_STYLES = {
  experiencia: {
    coverBg: 'bg-[var(--book-cover-exp)]',
    border: 'border-grimoire-gold/30 group-hover:border-grimoire-gold/70 dark:border-grimoire-gold/25 dark:group-hover:border-grimoire-gold/65',
    accentText: 'text-grimoire-bronze-dark dark:text-grimoire-gold',
    ribbonBg: 'bg-[#8C3B4A]',
    glow: 'group-hover:shadow-[0_14px_34px_rgba(36,26,20,0.16)] dark:group-hover:shadow-[0_12px_36px_rgba(212,180,131,0.16)]',
  },
  educacion: {
    coverBg: 'bg-[var(--book-cover-edu)]',
    border: 'border-grimoire-slate/30 group-hover:border-grimoire-slate/70 dark:border-grimoire-silver/25 dark:group-hover:border-grimoire-silver/65',
    accentText: 'text-grimoire-slate-dark dark:text-grimoire-silver',
    ribbonBg: 'bg-[#4B5882]',
    glow: 'group-hover:shadow-[0_14px_34px_rgba(36,26,20,0.16)] dark:group-hover:shadow-[0_12px_36px_rgba(184,193,236,0.16)]',
  },
  proyectos: {
    coverBg: 'bg-[var(--book-cover-proj)]',
    border: 'border-grimoire-plum/30 group-hover:border-grimoire-plum/70 dark:border-grimoire-rose/25 dark:group-hover:border-grimoire-rose/65',
    accentText: 'text-grimoire-plum-dark dark:text-grimoire-rose',
    ribbonBg: 'bg-[#7A3B69]',
    glow: 'group-hover:shadow-[0_14px_34px_rgba(36,26,20,0.16)] dark:group-hover:shadow-[0_12px_36px_rgba(212,153,185,0.16)]',
  },
};

function CategoryEmblem({ category, className = '' }) {
  if (category === 'educacion') {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M20.5 7.5a8.5 8.5 0 1 0 4 15.9A9 9 0 0 1 20.5 7.5Z" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="22.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
        <path d="M10 9v2M9 10h2" strokeLinecap="round" />
      </svg>
    );
  }

  if (category === 'proyectos') {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4">
        <polygon points="16,4 26,12 22,26 10,26 6,12" strokeLinejoin="round" />
        <path d="M16 4v22M6 12l10 4 10-4" strokeLinejoin="round" opacity="0.7" />
      </svg>
    );
  }

  // Brújula / Estrella solar para Experiencia
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="16" cy="16" r="9.5" opacity="0.65" />
      <path d="M16 4v24M4 16h24" strokeLinecap="round" opacity="0.5" />
      <polygon points="16,8 18.4,13.6 24,16 18.4,18.4 16,24 13.6,18.4 8,16 13.6,13.6" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Libro cerrado (grimorio) reutilizable para Experiencia, Educación y Proyectos.
 */
export default function GrimoireBook({
  category = 'experiencia',
  categoryLabel,
  title,
  subtitle,
  period,
  tags = [],
  onClick,
}) {
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.experiencia;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Abrir libro: ${title}${subtitle ? ` - ${subtitle}` : ''}`}
      className={[
        'group relative w-full h-full text-left cursor-pointer',
        'rounded-r-xl rounded-l-sm overflow-visible',
        'transition-all duration-400 ease-out hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
      ].join(' ')}
    >
      {/* Cinta marcapáginas que asoma al hacer hover */}
      <span
        aria-hidden="true"
        className={[
          'absolute -bottom-2.5 right-6 w-3.5 h-5 rounded-b-sm z-0',
          'transition-all duration-300 ease-out',
          'translate-y-0 opacity-75 group-hover:translate-y-1.5 group-hover:opacity-100',
          style.ribbonBg,
        ].join(' ')}
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)' }}
      />

      {/* Cuerpo del libro */}
      <div
        className={[
          'relative z-10 flex h-full min-h-[220px] rounded-r-xl rounded-l-sm border overflow-hidden',
          'shadow-[0_8px_24px_rgba(36,26,20,0.10)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)]',
          'transition-all duration-400',
          style.coverBg,
          style.border,
          style.glow,
        ].join(' ')}
      >
        {/* Lomo izquierdo del libro */}
        <div
          aria-hidden="true"
          className="w-4 sm:w-5 shrink-0 border-r border-black/15 dark:border-white/10 relative"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.06) 45%, rgba(0,0,0,0.18) 100%)',
          }}
        >
          <span className="absolute top-5 inset-x-0.5 h-px bg-current opacity-20" />
          <span className="absolute bottom-5 inset-x-0.5 h-px bg-current opacity-20" />
        </div>

        {/* Tapa frontal con marco filigrana */}
        <div className="relative flex-1 p-5 flex flex-col justify-between">
          {/* Marco interior sutil */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-r-lg border border-current opacity-[0.12] group-hover:opacity-[0.24] transition-opacity duration-300"
          />

          {/* Encabezado: Emblema + Categoría + Hint Abrir */}
          <div className="relative flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CategoryEmblem
                category={category}
                className={`w-7 h-7 shrink-0 ${style.accentText} transition-transform duration-500 group-hover:scale-110`}
              />
              {categoryLabel && (
                <span className={`font-mono-hud text-[11px] tracking-[0.20em] uppercase ${style.accentText}`}>
                  {categoryLabel}
                </span>
              )}
            </div>

            <span
              className={[
                'font-mono-hud text-[11px] tracking-[0.14em] uppercase px-2.5 py-0.5 rounded-full',
                'border border-current/30 opacity-80 group-hover:opacity-100',
                'transition-all duration-300',
                style.accentText,
              ].join(' ')}
            >
              Abrir ✧
            </span>
          </div>

          {/* Título y Subtítulo */}
          <div className="relative my-4">
            <h3 className="font-serif-display text-base sm:text-lg font-semibold leading-snug line-clamp-3 text-stone-900 dark:text-grimoire-starlight group-hover:text-amber-900 dark:group-hover:text-grimoire-cream transition-colors">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1.5 text-xs sm:text-sm text-stone-700 dark:text-indigo-200/75 line-clamp-2">
                {subtitle}
              </p>
            )}
          </div>

          {/* Pie de tapa: Fecha + Tags */}
          <div className="relative flex items-center justify-between gap-2 pt-2 border-t border-black/10 dark:border-white/10">
            {period ? (
              <span className="font-mono-hud text-[11px] tracking-wider text-stone-700 dark:text-indigo-200/80">
                {period}
              </span>
            ) : (
              <span />
            )}

            {tags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                {tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/5 text-stone-800 dark:text-indigo-100/90 border border-black/10 dark:border-white/10"
                  >
                    {tag}
                  </span>
                ))}
                {tags.length > 2 && (
                  <span className="text-[11px] text-stone-600 dark:text-indigo-200/75">
                    +{tags.length - 2}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
