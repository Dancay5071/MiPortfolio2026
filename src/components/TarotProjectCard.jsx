import { useState } from 'react';

const ROMAN_NUMERALS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
];

const CATEGORY_GLYPHS = {
  Minijuegos: '○',
  Android: '◉',
  'Aplicaciones Web': '◊',
  'Aplicaciones de Escritorio': '◈',
  other: '✧',
};

const toRoman = (index) => ROMAN_NUMERALS[index] || String(index + 1);

function TarotCorner({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={`w-5 h-5 pointer-events-none text-grimoire-bronze/55 dark:text-grimoire-gold/45 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
    >
      <path d="M2 22V8a6 6 0 0 1 6-6h14" />
      <circle cx="6.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Proyecto destacado ("Arcano Mayor") — vitrina horizontal protagonista
 * con acceso directo a Demo, Código y apertura de carta ampliada.
 */
export function FeaturedTarotProject({
  category,
  title,
  description,
  imageUrl,
  tags = [],
  demoUrl,
  githubUrl,
  onOpenModal,
}) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const showFallback = !imageUrl || imgError;
  const glyph = CATEGORY_GLYPHS[category] || CATEGORY_GLYPHS.other;

  return (
    <article
      className={[
        'group relative w-full rounded-3xl p-2 sm:p-2.5 transition-all duration-400',
        'bg-grimoire-ivory dark:bg-grimoire-obsidian',
        'border border-grimoire-bronze/50 hover:border-grimoire-bronze/90 dark:border-grimoire-gold/40 dark:hover:border-grimoire-gold/80',
        'shadow-[0_14px_38px_rgba(36,26,20,0.12)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.55),0_0_32px_rgba(212,180,131,0.10)]',
      ].join(' ')}
    >
      {/* Marco interior doble con esquinas filigrana */}
      <div className="relative overflow-hidden rounded-2xl border border-grimoire-bronze/30 dark:border-grimoire-gold/25 p-4 sm:p-6">
        <span aria-hidden="true" className="mystic-foil-sheen" />
        <TarotCorner className="absolute top-2 left-2" />
        <TarotCorner className="absolute top-2 right-2 rotate-90" />
        <TarotCorner className="absolute bottom-2 left-2 -rotate-90" />
        <TarotCorner className="absolute bottom-2 right-2 rotate-180" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Captura protagonista (clickeable para abrir la carta ampliada) */}
          <button
            type="button"
            onClick={onOpenModal}
            aria-label={`Ampliar detalles de ${title}`}
            className="lg:col-span-6 relative aspect-[16/10] w-full overflow-hidden rounded-t-[2.25rem] rounded-b-xl border border-grimoire-bronze/35 dark:border-grimoire-gold/30 bg-stone-900/10 dark:bg-mystic-void cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {showFallback ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-grimoire-bronze-dark/70 dark:text-grimoire-gold/60 bg-grimoire-paper/40 dark:bg-mystic-void">
                <span aria-hidden="true" className="text-3xl">{glyph}</span>
                <span className="font-mono-hud text-xs tracking-[0.2em] uppercase">
                  {category || 'Proyecto'}
                </span>
              </div>
            ) : (
              <>
                {!imgLoaded && (
                  <div className="absolute inset-0 animate-pulse bg-amber-900/10 dark:bg-indigo-500/10" />
                )}
                <img
                  src={imageUrl}
                  alt={title}
                  width="640"
                  height="400"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onLoad={() => setImgLoaded(true)}
                  onError={() => setImgError(true)}
                  className={[
                    'w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100',
                    imgLoaded ? 'opacity-100' : 'opacity-0',
                  ].join(' ')}
                />
              </>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: 'linear-gradient(to top, rgba(11,9,20,0.35) 0%, transparent 50%)',
              }}
            />
          </button>

          {/* Contenido derecho */}
          <div className="lg:col-span-6 flex flex-col gap-3.5 text-left">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-hud text-[11px] tracking-[0.20em] uppercase text-grimoire-bronze-dark dark:text-grimoire-gold font-semibold">
                ✦ Arcano Mayor · I
              </span>

              <div className="flex items-center gap-2">
                {category && (
                  <span className="font-mono-hud text-[11px] tracking-[0.14em] uppercase text-stone-600 dark:text-indigo-200/80">
                    {glyph} {category}
                  </span>
                )}
                {demoUrl && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono-hud tracking-wider uppercase border border-emerald-700/30 dark:border-emerald-400/30 bg-emerald-700/10 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" aria-hidden="true" />
                    En vivo
                  </span>
                )}
              </div>
            </div>

            <h3 className="font-serif-display text-2xl sm:text-3xl font-bold leading-tight text-stone-900 dark:text-grimoire-starlight">
              {title}
            </h3>

            <p className="text-sm leading-relaxed text-stone-700 dark:text-indigo-100/85 line-clamp-3">
              {description}
            </p>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] px-2.5 py-0.5 rounded-full border border-grimoire-bronze/30 dark:border-grimoire-gold/25 bg-grimoire-bronze/10 dark:bg-white/5 text-stone-800 dark:text-indigo-100/90"
                  >
                    {tag}
                  </span>
                ))}
                {tags.length > 5 && (
                  <span className="text-[11px] text-stone-600 dark:text-indigo-200/75 self-center">
                    +{tags.length - 5}
                  </span>
                )}
              </div>
            )}

            {/* Acciones directas */}
            <div className="pt-3 mt-1 border-t border-grimoire-bronze/20 dark:border-grimoire-gold/15 flex flex-wrap items-center gap-2.5">
              {demoUrl && (
                <a
                  href={demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold tracking-[0.14em] uppercase bg-violet-700 hover:bg-violet-800 dark:bg-grimoire-gold dark:hover:bg-grimoire-cream text-white dark:text-grimoire-obsidian transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <span>Ver Demo</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold tracking-[0.14em] uppercase border border-grimoire-bronze/45 dark:border-grimoire-gold/40 text-stone-900 dark:text-grimoire-starlight hover:bg-grimoire-bronze/15 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <span>Código</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
              <button
                type="button"
                onClick={onOpenModal}
                className="ml-auto cursor-pointer font-mono-hud text-[11px] tracking-[0.18em] uppercase text-grimoire-bronze-dark dark:text-grimoire-gold hover:underline px-2 py-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                Revelar carta ✧
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Carta de Tarot / Oráculo estilizada para mostrar cada proyecto en la tirada.
 */
export default function TarotProjectCard({
  index = 0,
  category,
  title,
  description,
  imageUrl,
  tags = [],
  hasDemo = false,
  onClick,
}) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const showFallback = !imageUrl || imgError;
  const glyph = CATEGORY_GLYPHS[category] || CATEGORY_GLYPHS.other;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Revelar proyecto ${title}`}
      className={[
        'group relative w-full h-full text-left cursor-pointer rounded-2xl p-2',
        'transition-all duration-400 ease-out hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        'bg-grimoire-ivory dark:bg-grimoire-obsidian',
        'border border-grimoire-bronze/40 hover:border-grimoire-bronze/85 dark:border-grimoire-gold/30 dark:hover:border-grimoire-gold/75',
        'shadow-[0_10px_28px_rgba(36,26,20,0.10)] hover:shadow-[0_16px_38px_rgba(36,26,20,0.18)]',
        'dark:shadow-[0_12px_32px_rgba(0,0,0,0.50)] dark:hover:shadow-[0_14px_40px_rgba(212,180,131,0.18)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500',
      ].join(' ')}
    >
      {/* Marco interior doble estilo naipe con esquinas ornamentales */}
      <div className="relative h-full overflow-hidden rounded-xl border border-grimoire-bronze/25 dark:border-grimoire-gold/20 p-4 flex flex-col justify-between gap-3.5">
        <span aria-hidden="true" className="mystic-foil-sheen" />
        <TarotCorner className="absolute top-1.5 left-1.5" />
        <TarotCorner className="absolute top-1.5 right-1.5 rotate-90" />
        <TarotCorner className="absolute bottom-1.5 left-1.5 -rotate-90" />
        <TarotCorner className="absolute bottom-1.5 right-1.5 rotate-180" />

        {/* Encabezado: Cartela Romana centrada + indicador En vivo */}
        <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-mono-hud tracking-[0.18em] uppercase px-2">
          <span className="text-grimoire-bronze-dark dark:text-grimoire-gold font-semibold">
            — {toRoman(index)} —
          </span>
          {hasDemo ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" aria-hidden="true" />
              En vivo
            </span>
          ) : (
            <span className="text-stone-600 dark:text-indigo-200/75 truncate">
              {category}
            </span>
          )}
        </div>

        {/* Ventana arqueada celestial */}
        <div className="relative z-10 aspect-[4/3] w-full overflow-hidden rounded-t-[2.75rem] rounded-b-lg border border-grimoire-bronze/35 dark:border-grimoire-gold/25 bg-stone-900/10 dark:bg-mystic-void">
          {showFallback ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-grimoire-bronze-dark/70 dark:text-grimoire-gold/60 bg-grimoire-paper/40 dark:bg-mystic-void">
              <span aria-hidden="true" className="text-2xl">{glyph}</span>
              <span className="font-mono-hud text-[11px] tracking-[0.18em] uppercase">
                {category || 'Proyecto'}
              </span>
            </div>
          ) : (
            <>
              {!imgLoaded && (
                <div className="absolute inset-0 animate-pulse bg-amber-900/10 dark:bg-indigo-500/10" />
              )}
              <img
                src={imageUrl}
                alt={title}
                width="600"
                height="450"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgError(true)}
                className={[
                  'w-full h-full object-cover transition-all duration-700 ease-out',
                  'brightness-[0.95] group-hover:brightness-100 group-hover:scale-105',
                  'motion-reduce:transition-none motion-reduce:group-hover:scale-100',
                  imgLoaded ? 'opacity-100' : 'opacity-0',
                ].join(' ')}
              />
            </>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(11,9,20,0.42) 0%, transparent 52%)',
            }}
          />
        </div>

        {/* Divisor con glifo de categoría */}
        <div className="relative z-10 flex items-center justify-center gap-2.5 px-4" aria-hidden="true">
          <span className="h-px flex-1 bg-grimoire-bronze/30 dark:bg-grimoire-gold/25" />
          <span className="text-xs text-grimoire-bronze-dark dark:text-grimoire-gold">{glyph}</span>
          <span className="h-px flex-1 bg-grimoire-bronze/30 dark:bg-grimoire-gold/25" />
        </div>

        {/* Título + Descripción */}
        <div className="relative z-10 text-center px-1">
          <h3 className="font-serif-display text-base sm:text-lg font-bold leading-snug text-stone-900 dark:text-grimoire-starlight group-hover:text-amber-900 dark:group-hover:text-grimoire-cream transition-colors">
            {title}
          </h3>
          <p className="mt-1.5 text-xs text-stone-700 dark:text-indigo-200/85 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-1.5">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[11px] px-2.5 py-0.5 rounded-full border border-grimoire-bronze/30 dark:border-grimoire-gold/25 bg-grimoire-bronze/10 dark:bg-white/5 text-stone-800 dark:text-indigo-100/90"
              >
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="text-[11px] text-stone-600 dark:text-indigo-200/75">
                +{tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Pie de la carta */}
        <div className="relative z-10 pt-2.5 border-t border-grimoire-bronze/20 dark:border-grimoire-gold/15 flex items-center justify-center">
          <span className="font-mono-hud text-[11px] tracking-[0.20em] uppercase text-grimoire-bronze-dark dark:text-grimoire-gold opacity-85 group-hover:opacity-100 transition-opacity">
            Revelar carta ✧
          </span>
        </div>
      </div>
    </button>
  );
}
