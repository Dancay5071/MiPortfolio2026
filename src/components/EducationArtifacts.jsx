import { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { splitDescription } from '../utils/text';

function DiplomaCorner({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={`w-8 h-8 sm:w-10 sm:h-10 pointer-events-none text-grimoire-ornament/65 ${className}`}
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
    >
      <path d="M2 38V12a10 10 0 0 1 10-10h26" />
      <path d="M6 32V14a8 8 0 0 1 8-8h18" opacity="0.6" />
      <path d="M12 12l2.2 2.2M14.2 12L12 14.2" strokeWidth="1" opacity="0.7" />
      <circle cx="9" cy="9" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function WaxSealBadge() {
  return (
    <div
      aria-hidden="true"
      className="relative w-11 h-11 sm:w-12 sm:h-12 shrink-0 select-none"
    >
      {/* Dos cintas borgoña colgando debajo del lacre */}
      <span
        className="absolute -bottom-2.5 left-2 w-2.5 h-5 -rotate-12 rounded-b-sm shadow-sm"
        style={{
          background: 'linear-gradient(180deg, #7A1E32 0%, #4E0F1D 100%)',
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)',
        }}
      />
      <span
        className="absolute -bottom-2.5 right-2 w-2.5 h-5 rotate-12 rounded-b-sm shadow-sm"
        style={{
          background: 'linear-gradient(180deg, #8B2239 0%, #581222 100%)',
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)',
        }}
      />

      {/* Sello de lacre borgoña con relieve */}
      <div
        className="relative z-10 w-full h-full rounded-full flex items-center justify-center border-2 border-[#B34358]/60 shadow-[0_6px_18px_rgba(45,8,18,0.55),inset_0_2px_6px_rgba(255,210,190,0.25)]"
        style={{
          background:
            'radial-gradient(circle at 35% 30%, #A82D47 0%, #7C1B30 55%, #4A0D1B 100%)',
        }}
      >
        {/* Anillo interior estampado */}
        <div className="w-[82%] h-[82%] rounded-full border border-grimoire-gold/55 flex items-center justify-center">
          <svg
            className="w-5 h-5 text-grimoire-gold drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="3.6" fill="currentColor" fillOpacity="0.35" />
            <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * Nivel 1 — Diploma Antiguo Envejecido para Carreras.
 * Borde deteriorado sutil, doble filete caligráfico y sello de lacre con cinta.
 * Los detalles permanecen ocultos por defecto para mantener limpio el diploma.
 */
export function WeatheredDiploma({ titulo, institucion, rango, descripcion }) {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();
  const lines = splitDescription(descripcion);
  const hasDetails = lines.length > 0;

  return (
    <article
      className="group relative w-full h-full flex flex-col p-2.5 sm:p-3 transition-shadow duration-300"
      style={{
        backgroundColor: 'var(--book-page)',
        color: 'var(--book-ink)',
        borderRadius: '6px 11px 8px 12px / 10px 6px 12px 8px',
        backgroundImage: [
          'radial-gradient(ellipse at 12% 15%, rgba(120, 82, 36, 0.22) 0%, transparent 45%)',
          'radial-gradient(ellipse at 88% 85%, rgba(110, 72, 30, 0.26) 0%, transparent 48%)',
          'radial-gradient(ellipse at 85% 12%, rgba(138, 109, 70, 0.14) 0%, transparent 40%)',
        ].join(', '),
        boxShadow:
          'inset 0 0 38px rgba(92, 62, 28, 0.30), inset 0 0 10px rgba(68, 44, 18, 0.22), 0 14px 36px rgba(0, 0, 0, 0.26)',
        border: '1px solid rgba(110, 80, 44, 0.45)',
      }}
    >
      {/* Marco doble caligráfico */}
      <div className="relative flex-1 flex flex-col rounded-sm border border-grimoire-ornament/55 p-1.5">
        <div className="relative flex-1 flex flex-col justify-center border border-grimoire-ornament/30 px-5 py-5 sm:px-8 sm:py-5 text-center">
          <span aria-hidden="true" className="mystic-foil-sheen" />
          {/* Esquinas caligráficas */}
          <DiplomaCorner className="absolute top-1.5 left-1.5" />
          <DiplomaCorner className="absolute top-1.5 right-1.5 rotate-90" />
          <DiplomaCorner className="absolute bottom-1.5 left-1.5 -rotate-90" />
          <DiplomaCorner className="absolute bottom-1.5 right-1.5 rotate-180" />

          {/* Contenido centrado */}
          <div className="relative z-10 max-w-xl mx-auto">
            <p className="font-mono-hud text-[11px] tracking-[0.18em] uppercase text-grimoire-ink-label">
              {institucion}
              {rango && rango !== 'S/F' ? ` · ${rango}` : ''}
            </p>

            <h4 className="mt-2 font-serif-display text-lg sm:text-xl font-bold leading-snug text-grimoire-ink">
              {titulo}
            </h4>

            {/* Divisor sutil */}
            <div className="mt-2.5 flex items-center justify-center gap-3" aria-hidden="true">
              <span className="h-px w-12 bg-grimoire-ornament/40" />
              <span className="text-[11px] text-grimoire-ornament">✧ ☉ ✧</span>
              <span className="h-px w-12 bg-grimoire-ornament/40" />
            </div>

            {hasDetails && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setIsOpen((prev) => !prev)}
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                  className="inline-flex items-center gap-1.5 cursor-pointer font-mono-hud text-[11px] tracking-[0.16em] uppercase px-3.5 py-1 rounded-full border border-grimoire-ornament/40 bg-grimoire-ornament/10 hover:bg-grimoire-ornament/20 text-grimoire-ink-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
                >
                  {isOpen ? 'Ocultar detalles ↑' : 'Ver detalles ✧'}
                </button>

                <div id={contentId}>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 pt-4 border-t border-grimoire-ornament/25 space-y-2 text-sm sm:text-[15px] leading-relaxed text-grimoire-ink-body">
                          {lines.map((line, i) => (
                            <p key={i}>{line}</p>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>

          {/* Sello de lacre en la esquina inferior derecha */}
          <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-4 sm:right-5 flex justify-center">
            <WaxSealBadge />
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Nivel 2 — Cédula / Certificado editorial para Formación Profesional.
 */
export function FormationCertificate({ titulo, institucion, rango, descripcion }) {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();
  const lines = splitDescription(descripcion);
  const hasDetails = lines.length > 0;

  return (
    <article
      className={[
        'rounded-2xl border transition-all duration-300',
        'bg-grimoire-ivory/90 dark:bg-grimoire-obsidian/80',
        'border-grimoire-slate/35 hover:border-grimoire-slate/70 dark:border-grimoire-silver/25 dark:hover:border-grimoire-silver/55',
        'shadow-[0_6px_22px_rgba(36,26,20,0.06)] dark:shadow-[0_8px_26px_rgba(0,0,0,0.35)]',
      ].join(' ')}
    >
      <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Medallón lunar */}
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center border border-grimoire-slate/40 dark:border-grimoire-silver/35 bg-grimoire-slate/10 dark:bg-grimoire-silver/10 text-grimoire-slate-dark dark:text-grimoire-silver"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 4.5a7.5 7.5 0 1 0 5 13 8 8 0 0 1-5-13Z" />
            </svg>
          </span>

          <div className="min-w-0">
            <h4 className="font-sans-body text-base font-semibold leading-snug text-stone-900 dark:text-grimoire-starlight">
              {titulo}
            </h4>
            <p className="mt-0.5 text-xs sm:text-sm text-stone-700 dark:text-indigo-200/80 truncate">
              {institucion}
              {rango && rango !== 'S/F' ? ` · ${rango}` : ''}
            </p>
          </div>
        </div>

        {hasDetails && (
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls={contentId}
            className="shrink-0 cursor-pointer font-mono-hud text-[11px] tracking-[0.14em] uppercase text-grimoire-bronze-dark dark:text-grimoire-gold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded px-1.5 py-1"
          >
            {isOpen ? 'Ocultar ↑' : 'Ver detalle ✧'}
          </button>
        )}
      </div>

      {hasDetails && (
        <div id={contentId}>
          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 pt-3 border-t border-grimoire-slate/20 dark:border-grimoire-silver/15 space-y-2 text-sm leading-relaxed text-stone-700 dark:text-indigo-100/85">
                  {lines.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </article>
  );
}

/**
 * Nivel 3 — Registro de Sellos compacto y escaneable para Cursos y Certificaciones.
 */
export function CourseRegistryItem({ titulo, institucion, rango, descripcion }) {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();
  const lines = splitDescription(descripcion);
  const hasDetails = lines.length > 0;

  const RowTag = hasDetails ? 'button' : 'div';

  return (
    <div className="border-b border-grimoire-bronze/20 dark:border-grimoire-gold/15 py-3.5">
      <RowTag
        {...(hasDetails
          ? {
              type: 'button',
              onClick: () => setIsOpen((prev) => !prev),
              'aria-expanded': isOpen,
              'aria-controls': contentId,
            }
          : {})}
        className={[
          'group w-full text-left flex items-start justify-between gap-3 rounded-lg',
          hasDetails
            ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500'
            : '',
        ].join(' ')}
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="mt-0.5 text-sm text-grimoire-bronze-dark dark:text-grimoire-gold shrink-0"
          >
            ✧
          </span>
          <div className="min-w-0">
            <h4 className="font-sans-body text-sm sm:text-[15px] font-medium leading-snug text-stone-900 dark:text-grimoire-starlight group-hover:text-amber-900 dark:group-hover:text-grimoire-cream transition-colors">
              {titulo}
            </h4>
            <p className="mt-0.5 text-xs text-stone-600 dark:text-indigo-200/75">
              {institucion}
              {rango && rango !== 'S/F' ? ` · ${rango}` : ''}
            </p>
          </div>
        </div>

        {hasDetails && (
          <span
            aria-hidden="true"
            className="shrink-0 font-mono-hud text-[11px] text-grimoire-bronze-dark dark:text-grimoire-gold/80 pt-0.5"
          >
            {isOpen ? '−' : '+'}
          </span>
        )}
      </RowTag>

      {hasDetails && (
        <div id={contentId}>
          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="pl-6 pr-2 pt-2.5 space-y-1.5 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-indigo-100/80">
                  {lines.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
