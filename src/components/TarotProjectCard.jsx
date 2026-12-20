import { useState } from 'react';

const ROMAN_NUMERALS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
];

const toRoman = (index) => ROMAN_NUMERALS[index] || String(index + 1);

/**
 * Carta de Tarot / Oráculo para mostrar cada proyecto.
 * Al hacer clic abre el detalle completo.
 */
export default function TarotProjectCard({
  index = 0,
  category,
  title,
  description,
  imageUrl,
  tags = [],
  onClick,
}) {
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Revelar proyecto ${title}`}
      className={[
        'group relative w-full text-left cursor-pointer rounded-2xl p-2',
        'transition-all duration-400 ease-out hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        'bg-grimoire-ivory dark:bg-grimoire-obsidian',
        'border border-grimoire-bronze/40 hover:border-grimoire-bronze/85 dark:border-grimoire-gold/30 dark:hover:border-grimoire-gold/75',
        'shadow-[0_10px_28px_rgba(36,26,20,0.10)] hover:shadow-[0_16px_38px_rgba(36,26,20,0.18)]',
        'dark:shadow-[0_12px_32px_rgba(0,0,0,0.50)] dark:hover:shadow-[0_14px_40px_rgba(212,180,131,0.18)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500',
      ].join(' ')}
    >
      {/* Marco interior doble estilo naipe */}
      <div className="relative h-full rounded-xl border border-grimoire-bronze/25 dark:border-grimoire-gold/20 p-3.5 flex flex-col justify-between gap-3">
        {/* Encabezado: Arcano Romano + Categoría */}
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono-hud tracking-[0.2em] uppercase">
          <span className="text-grimoire-bronze-dark dark:text-grimoire-gold font-semibold">
            ✦ {toRoman(index)}
          </span>
          <span className="text-stone-600 dark:text-indigo-200/65 truncate">
            {category}
          </span>
        </div>

        {/* Ventana de ilustración (arco superior sutil) */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-3xl rounded-b-md border border-grimoire-bronze/30 dark:border-grimoire-gold/25 bg-stone-900/10 dark:bg-mystic-void">
          {!imgLoaded && (
            <div className="absolute inset-0 animate-pulse bg-amber-900/10 dark:bg-indigo-500/10" />
          )}
          {imageUrl && (
            <img
              src={imageUrl}
              alt={title}
              referrerPolicy="no-referrer"
              onLoad={() => setImgLoaded(true)}
              className={[
                'w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105',
                imgLoaded ? 'opacity-100' : 'opacity-0',
              ].join(' ')}
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(11,9,20,0.45) 0%, transparent 55%)',
            }}
          />
        </div>

        {/* Título + Descripción */}
        <div className="text-center px-1">
          <h3 className="font-serif-display text-base sm:text-lg font-bold leading-snug text-stone-900 dark:text-grimoire-starlight group-hover:text-amber-900 dark:group-hover:text-grimoire-cream transition-colors">
            {title}
          </h3>
          <p className="mt-1.5 text-xs text-stone-700 dark:text-indigo-200/75 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-2 py-0.5 rounded-full border border-grimoire-bronze/30 dark:border-grimoire-gold/25 bg-grimoire-bronze/10 dark:bg-white/5 text-stone-700 dark:text-indigo-200/80"
              >
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="text-[10px] text-stone-500 dark:text-indigo-300/55">
                +{tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Pie de la carta */}
        <div className="pt-2 border-t border-grimoire-bronze/20 dark:border-grimoire-gold/15 flex items-center justify-center">
          <span className="font-mono-hud text-[10px] tracking-[0.22em] uppercase text-grimoire-bronze-dark dark:text-grimoire-gold opacity-75 group-hover:opacity-100 transition-opacity">
            Revelar carta ✧
          </span>
        </div>
      </div>
    </button>
  );
}
