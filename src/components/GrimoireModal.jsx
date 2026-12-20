import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

function CornerOrnament({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={`w-7 h-7 pointer-events-none text-grimoire-ornament/45 ${className}`}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
    >
      <path d="M3 29V9a6 6 0 0 1 6-6h20" />
      <path d="M7 23V11a4 4 0 0 1 4-4h12" opacity="0.6" />
      <circle cx="9" cy="9" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Modal de libro abierto con hojas color pergamino antiguo,
 * lomo central con sombra, navegación entre ítems y soporte responsive.
 */
export default function GrimoireModal({
  isOpen,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
  categoryLabel,
  title,
  subtitle,
  period,
  summary,
  description,
  tags = [],
  imageUrl,
  links = [],
}) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  // Bloqueo de scroll y manejo de foco inicial/restauración al abrir y cerrar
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

  // Navegación por teclado (Esc, flechas) y focus trap (Tab / Shift+Tab)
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

  const descriptionBlocks = Array.isArray(description)
    ? description.filter(Boolean)
    : String(description || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={title || 'Detalle del libro'}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Contenedor del libro abierto + flechas */}
          <motion.div
            className="relative z-10 w-full max-w-4xl flex items-center gap-2 sm:gap-4"
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Flecha Anterior (Desktop) */}
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                disabled={!hasPrev}
                aria-label="Libro anterior"
                className={[
                  'hidden md:flex w-10 h-10 shrink-0 rounded-full items-center justify-center',
                  'border border-amber-200/30 bg-grimoire-obsidian/85 text-amber-100',
                  'transition-all duration-200',
                  hasPrev
                    ? 'cursor-pointer hover:scale-110 hover:border-amber-200/70'
                    : 'opacity-25 cursor-not-allowed',
                ].join(' ')}
              >
                ‹
              </button>
            )}

            {/* Tapa exterior del libro abierto */}
            <div
              className="relative w-full rounded-xl p-2 sm:p-3 shadow-[0_24px_70px_rgba(0,0,0,0.65)] border border-grimoire-bronze/40"
              style={{
                background: 'linear-gradient(135deg, #241B2F 0%, #171220 50%, #241B2F 100%)',
              }}
            >
              {/* Botón Cerrar */}
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Cerrar libro"
                className={[
                  'absolute top-4 right-4 sm:top-5 sm:right-5 z-30 cursor-pointer',
                  'px-2.5 py-1 rounded-full text-xs font-medium tracking-wide',
                  'border border-grimoire-ornament/35 bg-grimoire-paper/80 hover:bg-grimoire-paper-edge',
                  'text-grimoire-ink transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700',
                ].join(' ')}
              >
                ✕ Cerrar
              </button>

              {/* Hojas interiores (pergamino antiguo) */}
              <div
                className="relative grid grid-cols-1 md:grid-cols-2 rounded-lg overflow-hidden max-h-[82vh] overflow-y-auto md:overflow-hidden"
                style={{
                  backgroundColor: 'var(--book-page)',
                  color: 'var(--book-ink)',
                  boxShadow: 'inset 0 0 36px rgba(120, 86, 42, 0.22)',
                }}
              >
                {/* Sombra del pliegue central (solo desktop) */}
                <div
                  aria-hidden="true"
                  className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-20"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(74,56,43,0.14) 45%, rgba(36,26,20,0.28) 50%, rgba(74,56,43,0.14) 55%, transparent 100%)',
                  }}
                />

                {/* PÁGINA IZQUIERDA */}
                <div className="relative p-6 sm:p-8 md:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-grimoire-ornament/25">
                  <CornerOrnament className="absolute top-3 left-3" />
                  <CornerOrnament className="hidden md:block absolute bottom-3 left-3 -rotate-90" />

                  <div className="relative z-10 pt-4 md:pt-6">
                    {categoryLabel && (
                      <p className="font-mono-hud text-[11px] tracking-[0.22em] uppercase text-grimoire-ink-label mb-3">
                        ✦ {categoryLabel}
                      </p>
                    )}

                    <h2 className="font-serif-display text-2xl sm:text-3xl font-bold leading-tight text-grimoire-ink">
                      {title}
                    </h2>

                    {subtitle && (
                      <p className="mt-2 text-sm sm:text-base font-medium text-grimoire-ink-muted">
                        {subtitle}
                      </p>
                    )}

                    {period && (
                      <p className="mt-1 font-mono-hud text-xs tracking-wider text-grimoire-ink-faint">
                        {period}
                      </p>
                    )}

                    {/* Divisor celestial */}
                    <div className="my-5 flex items-center gap-3" aria-hidden="true">
                      <span className="h-px flex-1 bg-grimoire-ornament/35" />
                      <span className="text-xs text-grimoire-ornament">✧ ☾ ✧</span>
                      <span className="h-px flex-1 bg-grimoire-ornament/35" />
                    </div>

                    {summary && (
                      <p className="italic text-sm leading-relaxed text-grimoire-ink-soft">
                        {summary}
                      </p>
                    )}

                    {imageUrl && (
                      <div className="mt-4 rounded-md overflow-hidden border border-grimoire-ornament/35 shadow-sm">
                        <img
                          src={imageUrl}
                          alt={title}
                          referrerPolicy="no-referrer"
                          className="w-full h-40 object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* Navegación móvil */}
                  {(onPrev || onNext) && (
                    <div className="mt-6 flex md:hidden items-center justify-between pt-3 border-t border-grimoire-ornament/20">
                      <button
                        type="button"
                        onClick={onPrev}
                        disabled={!hasPrev}
                        className="text-xs font-medium text-grimoire-ink-muted disabled:opacity-30 cursor-pointer"
                      >
                        ← Anterior
                      </button>
                      <button
                        type="button"
                        onClick={onNext}
                        disabled={!hasNext}
                        className="text-xs font-medium text-grimoire-ink-muted disabled:opacity-30 cursor-pointer"
                      >
                        Siguiente →
                      </button>
                    </div>
                  )}
                </div>

                {/* PÁGINA DERECHA */}
                <div className="relative p-6 sm:p-8 md:p-10 flex flex-col justify-between md:max-h-[75vh] md:overflow-y-auto">
                  <CornerOrnament className="hidden md:block absolute top-3 right-3 rotate-90" />
                  <CornerOrnament className="absolute bottom-3 right-3 rotate-180" />

                  <div className="relative z-10 md:pt-6 space-y-4">
                    {descriptionBlocks.length > 0 ? (
                      <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-grimoire-ink-body">
                        {descriptionBlocks.map((block, idx) => (
                          <p key={idx}>{block}</p>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm italic text-grimoire-ink-faint">
                        Sin descripción registrada.
                      </p>
                    )}

                    {tags.length > 0 && (
                      <div className="pt-3 flex flex-wrap gap-2">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-2.5 py-1 rounded-md border border-grimoire-ornament/40 bg-grimoire-ornament/10 text-grimoire-ink-soft font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {links.length > 0 && (
                    <div className="relative z-10 mt-6 pt-4 border-t border-grimoire-ornament/25 flex flex-wrap gap-3">
                      {links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold border border-grimoire-ink-faint/45 bg-grimoire-ink text-grimoire-ivory hover:bg-grimoire-ink-soft transition-colors"
                        >
                          <span>{link.label}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Flecha Siguiente (Desktop) */}
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                disabled={!hasNext}
                aria-label="Libro siguiente"
                className={[
                  'hidden md:flex w-10 h-10 shrink-0 rounded-full items-center justify-center',
                  'border border-amber-200/30 bg-grimoire-obsidian/85 text-amber-100',
                  'transition-all duration-200',
                  hasNext
                    ? 'cursor-pointer hover:scale-110 hover:border-amber-200/70'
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
