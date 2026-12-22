import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const ROMAN_NUMERALS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
];

const toRoman = (index) => ROMAN_NUMERALS[index] || String(index + 1);

/**
 * Carta de Tarot ampliada para inspeccionar un proyecto en detalle,
 * coherente con TarotProjectCard (marco doble, arcano romano, links Demo/Código,
 * navegación con teclado y focus trap).
 */
export default function TarotProjectModal({
  isOpen,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
  index = 0,
  category,
  title,
  description,
  tags = [],
  imageUrl,
  links = [],
}) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const [imgError, setImgError] = useState(false);

  // Reiniciar estado de error si cambia la imagen al navegar entre cartas
  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  // Bloqueo de scroll y manejo de foco inicial/restauración
  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 40);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, [isOpen]);

  // Navegación por teclado y focus trap
  useEffect(() => {
    if (!isOpen) return;

    const FOCUSABLE_SELECTOR =
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
        return;
      }
      if (e.key === 'ArrowLeft' && hasPrev) {
        onPrev?.();
        return;
      }
      if (e.key === 'ArrowRight' && hasNext) {
        onNext?.();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (!dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onPrev, onNext, hasPrev, hasNext]);

  const descriptionBlocks = String(description || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={title || 'Detalle del proyecto'}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            className="relative z-10 w-full max-w-2xl flex items-center gap-3 sm:gap-4"
            initial={{ opacity: 0, scale: 0.92, rotateY: -12 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            exit={{ opacity: 0, scale: 0.94, rotateY: 8 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            style={{ perspective: 1200 }}
          >
            {/* Flecha Anterior (Desktop) */}
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                disabled={!hasPrev}
                aria-label="Carta anterior"
                className={[
                  'hidden md:flex w-10 h-10 shrink-0 rounded-full items-center justify-center',
                  'border border-grimoire-gold/40 bg-grimoire-obsidian/90 text-amber-100',
                  'transition-all duration-200',
                  hasPrev
                    ? 'cursor-pointer hover:scale-110 hover:border-grimoire-gold/80'
                    : 'opacity-25 cursor-not-allowed',
                ].join(' ')}
              >
                ‹
              </button>
            )}

            {/* Carta ampliada */}
            <div
              className={[
                'relative w-full rounded-3xl p-2.5 sm:p-3 max-h-[86vh] flex flex-col',
                'bg-grimoire-ivory dark:bg-grimoire-obsidian',
                'border-2 border-grimoire-bronze/55 dark:border-grimoire-gold/45',
                'shadow-[0_24px_70px_rgba(0,0,0,0.65)]',
              ].join(' ')}
            >
              {/* Marco interior doble estilo Tarot */}
              <div className="relative flex-1 overflow-y-auto rounded-2xl border border-grimoire-bronze/30 dark:border-grimoire-gold/25 p-5 sm:p-7 flex flex-col gap-5">
                {/* Encabezado: Arcano + Categoría + Cerrar */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-[11px] font-mono-hud tracking-[0.2em] uppercase">
                    <span className="text-grimoire-bronze-dark dark:text-grimoire-gold font-semibold">
                      ✦ ARCANO {toRoman(index)}
                    </span>
                    {category && (
                      <span className="text-stone-600 dark:text-indigo-200/75">
                        · {category}
                      </span>
                    )}
                  </div>

                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={onClose}
                    aria-label="Cerrar carta de proyecto"
                    className="cursor-pointer px-3 py-1 rounded-full text-xs font-medium border border-grimoire-bronze/40 dark:border-grimoire-gold/35 bg-grimoire-bronze/10 hover:bg-grimoire-bronze/20 dark:bg-white/5 dark:hover:bg-white/10 text-stone-900 dark:text-grimoire-starlight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    ✕ Cerrar
                  </button>
                </div>

                {/* Ventana de ilustración arqueada */}
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-t-[2rem] rounded-b-xl border border-grimoire-bronze/35 dark:border-grimoire-gold/30 bg-stone-900/10 dark:bg-mystic-void">
                  {imageUrl && !imgError ? (
                    <img
                      src={imageUrl}
                      alt={title}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-grimoire-bronze-dark/70 dark:text-grimoire-gold/60">
                      <span aria-hidden="true" className="text-3xl">◊</span>
                      <span className="font-mono-hud text-xs tracking-[0.2em] uppercase">
                        {category || 'Proyecto'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Título y divisor celestial */}
                <div className="text-center">
                  <h2 className="font-serif-display text-2xl sm:text-3xl font-bold leading-tight text-stone-900 dark:text-grimoire-starlight">
                    {title}
                  </h2>
                  <div className="mt-3 flex items-center justify-center gap-3" aria-hidden="true">
                    <span className="h-px w-16 bg-grimoire-bronze/40 dark:bg-grimoire-gold/35" />
                    <span className="text-xs text-grimoire-bronze-dark dark:text-grimoire-gold">✧ ☾ ✧</span>
                    <span className="h-px w-16 bg-grimoire-bronze/40 dark:bg-grimoire-gold/35" />
                  </div>
                </div>

                {/* Descripción */}
                <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-stone-800 dark:text-indigo-100/90">
                  {descriptionBlocks.length > 0 ? (
                    descriptionBlocks.map((block, i) => <p key={i}>{block}</p>)
                  ) : (
                    <p className="italic text-stone-600 dark:text-indigo-200/70 text-center">
                      Sin descripción registrada.
                    </p>
                  )}
                </div>

                {/* Stack tecnológico */}
                {tags.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-3 py-1 rounded-full border border-grimoire-bronze/35 dark:border-grimoire-gold/30 bg-grimoire-bronze/10 dark:bg-white/5 text-stone-800 dark:text-indigo-100 font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Enlaces Demo / Código */}
                {links.length > 0 && (
                  <div className="pt-4 border-t border-grimoire-bronze/25 dark:border-grimoire-gold/20 flex flex-wrap justify-center gap-3">
                    {links.map((link, i) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={
                          i === 0
                            ? 'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold tracking-[0.16em] uppercase bg-grimoire-ink hover:bg-grimoire-ink-soft dark:bg-grimoire-gold dark:hover:bg-grimoire-cream text-grimoire-ivory dark:text-grimoire-obsidian transition-colors'
                            : 'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold tracking-[0.16em] uppercase border border-grimoire-bronze/45 dark:border-grimoire-gold/40 text-stone-900 dark:text-grimoire-starlight hover:bg-grimoire-bronze/15 dark:hover:bg-white/10 transition-colors'
                        }
                      >
                        <span>{link.label}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                )}

                {/* Navegación móvil */}
                {(onPrev || onNext) && (
                  <div className="flex md:hidden items-center justify-between pt-3 border-t border-grimoire-bronze/20 dark:border-grimoire-gold/15">
                    <button
                      type="button"
                      onClick={onPrev}
                      disabled={!hasPrev}
                      className="text-xs font-medium text-stone-700 dark:text-indigo-200 disabled:opacity-30 cursor-pointer"
                    >
                      ← Anterior
                    </button>
                    <button
                      type="button"
                      onClick={onNext}
                      disabled={!hasNext}
                      className="text-xs font-medium text-stone-700 dark:text-indigo-200 disabled:opacity-30 cursor-pointer"
                    >
                      Siguiente →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Flecha Siguiente (Desktop) */}
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                disabled={!hasNext}
                aria-label="Carta siguiente"
                className={[
                  'hidden md:flex w-10 h-10 shrink-0 rounded-full items-center justify-center',
                  'border border-grimoire-gold/40 bg-grimoire-obsidian/90 text-amber-100',
                  'transition-all duration-200',
                  hasNext
                    ? 'cursor-pointer hover:scale-110 hover:border-grimoire-gold/80'
                    : 'opacity-25 cursor-not-allowed',
                ].join(' ')}
              >
                ›
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
