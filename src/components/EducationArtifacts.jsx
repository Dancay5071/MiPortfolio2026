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

// Dos siluetas rasgadas orgánicas distintas para que los diplomas lado a lado no parezcan clonados
const TORN_CLIP_PATHS = [
  'polygon(0.8% 1.4%, 6% 0.4%, 13% 1.5%, 22% 0.3%, 31% 1.2%, 34.5% 3.4%, 37.5% 0.9%, 48% 0.2%, 59% 1.3%, 68% 0.4%, 79% 1.4%, 87% 0.3%, 94% 1.6%, 98.4% 0.8%, 99.6% 9%, 98.8% 21%, 99.8% 35%, 97.9% 46%, 99.5% 58%, 98.6% 73%, 99.6% 86%, 98.2% 96.5%, 95.5% 98.8%, 86% 99.5%, 76% 98.3%, 67% 99.6%, 56% 98.5%, 45% 99.7%, 35% 98.4%, 25% 99.6%, 16% 97.6%, 12.5% 99.4%, 4.5% 98.7%, 1% 96.8%, 0.3% 85%, 1.3% 71%, 0.2% 57%, 1.9% 44%, 0.4% 31%, 1.4% 17%)',
  'polygon(1.4% 0.6%, 10% 1.6%, 19% 0.4%, 28% 1.5%, 39% 0.3%, 51% 1.3%, 61.5% 0.5%, 64.5% 3.2%, 67.5% 0.8%, 77% 0.3%, 88% 1.5%, 95.8% 0.6%, 99.2% 3.4%, 98.5% 15%, 99.7% 29%, 98.4% 43%, 99.6% 59%, 98.1% 72%, 99.4% 85%, 98.5% 97.6%, 91% 99.5%, 81% 98.2%, 72% 99.6%, 61% 98.4%, 50% 99.5%, 40% 97.4%, 36.5% 99.4%, 26% 98.5%, 15% 99.6%, 6% 98.3%, 1.2% 99.1%, 0.4% 88%, 1.7% 75%, 0.3% 61%, 1.3% 47%, 0.2% 33%, 2.1% 22%, 0.5% 11%)',
];

function PaperTearMarks({ variant = 0 }) {
  const isAlt = variant % 2 === 1;
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-20 opacity-45"
      viewBox="0 0 400 260"
      preserveAspectRatio="none"
      fill="none"
    >
      {isAlt ? (
        <>
          {/* Rasgadura superior derecha */}
          <path
            d="M258 4 L254 16 L259 24"
            stroke="#5A3A1A"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M259 4 L255.5 15.5 L260 23.5"
            stroke="#F5E9CE"
            strokeOpacity="0.45"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          {/* Rasgadura inferior centro-izquierda */}
          <path
            d="M158 256 L163 244 L159 237"
            stroke="#5A3A1A"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Grieta lateral izquierda */}
          <path
            d="M4 58 L15 62 L21 59"
            stroke="#6B4722"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.75"
          />
        </>
      ) : (
        <>
          {/* Rasgadura superior izquierda */}
          <path
            d="M138 4 L142 15 L137 23"
            stroke="#5A3A1A"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M139 4 L143 14.5 L138.2 22.5"
            stroke="#F5E9CE"
            strokeOpacity="0.45"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          {/* Rasgadura inferior izquierda */}
          <path
            d="M64 256 L68 245 L63 238"
            stroke="#5A3A1A"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Grieta lateral derecha */}
          <path
            d="M396 120 L384 124 L379 120"
            stroke="#6B4722"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.75"
          />
        </>
      )}
    </svg>
  );
}

/**
 * Nivel 1 — Diploma Antiguo Envejecido para Carreras.
 * Borde rasgado orgánico con sombra proyectada real, grietas finas,
 * doble filete caligráfico y sello de lacre sobresaliendo intacto.
 */
export function WeatheredDiploma({ titulo, institucion, rango, descripcion, variant = 0 }) {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();
  const lines = splitDescription(descripcion);
  const hasDetails = lines.length > 0;
  const clipPath = TORN_CLIP_PATHS[variant % TORN_CLIP_PATHS.length];

  return (
    <div
      className="relative w-full h-full flex flex-col transition-transform duration-300 ease-out hover:-translate-y-1"
      style={{
        filter: 'drop-shadow(0 12px 22px rgba(42, 26, 12, 0.28)) drop-shadow(0 2px 4px rgba(58, 36, 14, 0.24))',
      }}
    >
      <article
        className="relative w-full h-full flex-1 flex flex-col p-3.5 sm:p-4 overflow-hidden"
        style={{
          clipPath,
          backgroundColor: '#D5BF94',
          color: 'var(--book-ink)',
          backgroundImage: [
            // Fibras entrecruzadas finas típicas de papiro mate
            'repeating-linear-gradient(0deg, rgba(96, 66, 30, 0.055) 0px, rgba(96, 66, 30, 0.055) 1px, transparent 1px, transparent 5px)',
            'repeating-linear-gradient(90deg, rgba(112, 78, 36, 0.045) 0px, rgba(112, 78, 36, 0.045) 1px, transparent 1px, transparent 7px)',
            // Manchas secas y zonas tostadas de papiro envejecido opaco
            'radial-gradient(ellipse at 12% 16%, rgba(118, 82, 36, 0.30) 0%, transparent 46%)',
            'radial-gradient(ellipse at 88% 84%, rgba(108, 70, 28, 0.34) 0%, transparent 50%)',
            'radial-gradient(ellipse at 82% 14%, rgba(134, 96, 48, 0.22) 0%, transparent 42%)',
            'radial-gradient(ellipse at 24% 82%, rgba(122, 86, 40, 0.20) 0%, transparent 40%)',
            'radial-gradient(ellipse at 35% 4%, rgba(92, 58, 22, 0.24) 0%, transparent 24%)',
            'radial-gradient(ellipse at 65% 96%, rgba(92, 58, 22, 0.22) 0%, transparent 26%)',
          ].join(', '),
          boxShadow:
            'inset 0 0 46px rgba(84, 54, 22, 0.42), inset 0 0 14px rgba(58, 36, 14, 0.34)',
        }}
      >
        {/* Rasgaduras finas sobre el papel envejecido */}
        <PaperTearMarks variant={variant} />

        {/* Marco doble caligráfico */}
        <div className="relative flex-1 flex flex-col rounded-sm border border-grimoire-ornament/55 p-1.5">
          <div className="relative flex-1 flex flex-col justify-center border border-grimoire-ornament/30 px-5 py-5 sm:px-8 sm:py-5 text-center">
            {/* Esquinas caligráficas */}
            <DiplomaCorner className="absolute top-1.5 left-1.5" />
            <DiplomaCorner className="absolute top-1.5 right-1.5 rotate-90" />
            <DiplomaCorner className="absolute bottom-1.5 left-1.5 -rotate-90" />
            <DiplomaCorner className="absolute bottom-1.5 right-1.5 rotate-180" />

            {/* Contenido centrado */}
            <div className="relative z-10 max-w-xl mx-auto pb-2 sm:pb-0">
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
          </div>
        </div>
      </article>

      {/* Sello de lacre por fuera del clip-path para que sobresalga completo */}
      <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-3.5 sm:right-6 z-30 flex justify-center">
        <WaxSealBadge />
      </div>
    </div>
  );
}

function GuildCornerMark({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute w-2.5 h-2.5 border-grimoire-bronze/55 dark:border-grimoire-silver/45 ${className}`}
    />
  );
}

/**
 * Nivel 2 — Cédula / Credencial de Gremio para Formación Profesional.
 * Estética editorial con marco doble fino, emblema romboidal lunar y jerarquía tipográfica clara.
 */
export function FormationCertificate({ titulo, institucion, rango, descripcion }) {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();
  const lines = splitDescription(descripcion);
  const hasDetails = lines.length > 0;

  return (
    <article
      className={[
        'group relative overflow-hidden rounded-lg border transition-all duration-300',
        'bg-grimoire-ivory/95 dark:bg-grimoire-obsidian/85',
        'border-grimoire-bronze/35 hover:border-grimoire-bronze/75 dark:border-grimoire-silver/25 dark:hover:border-grimoire-silver/60',
        'shadow-[0_8px_24px_rgba(36,26,20,0.08)] hover:shadow-[0_12px_30px_rgba(36,26,20,0.13)]',
        'dark:shadow-[0_10px_28px_rgba(0,0,0,0.40)] dark:hover:shadow-[0_14px_34px_rgba(0,0,0,0.55)]',
      ].join(' ')}
    >
      {/* Destello metálico sutil al hover */}
      <span aria-hidden="true" className="mystic-foil-sheen" />

      {/* Marco interior ultrafino + micro-marcas geométricas en las 4 esquinas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[5px] rounded-[5px] border border-grimoire-bronze/18 dark:border-grimoire-silver/15"
      />
      <GuildCornerMark className="top-1.5 left-1.5 border-t border-l" />
      <GuildCornerMark className="top-1.5 right-1.5 border-t border-r" />
      <GuildCornerMark className="bottom-1.5 left-1.5 border-b border-l" />
      <GuildCornerMark className="bottom-1.5 right-1.5 border-b border-r" />

      <div className="relative z-10 p-5 sm:p-6">
        <div className="flex items-start gap-4">
          {/* Insignia romboidal de oficio con glifo lunar */}
          <div
            aria-hidden="true"
            className="relative mt-1 w-10 h-10 shrink-0 flex items-center justify-center"
          >
            <span className="absolute inset-1 rotate-45 rounded-[3px] border border-grimoire-bronze/55 dark:border-grimoire-silver/45 bg-grimoire-bronze/10 dark:bg-grimoire-silver/10 transition-transform duration-300 group-hover:scale-105" />
            <span className="absolute inset-[7px] rotate-45 rounded-[2px] border border-grimoire-bronze/25 dark:border-grimoire-silver/20" />
            <svg
              className="relative z-10 w-4 h-4 text-grimoire-bronze-dark dark:text-grimoire-silver"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.5 4.5a7.5 7.5 0 1 0 5 13 8 8 0 0 1-5-13Z" />
            </svg>
          </div>

          {/* Cuerpo editorial */}
          <div className="flex-1 min-w-0">
            {/* Fila superior: Institución completa + Período en etiqueta */}
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <p className="font-mono-hud text-[10px] sm:text-[11px] tracking-[0.15em] uppercase text-grimoire-bronze-dark dark:text-grimoire-silver/90">
                {institucion}
              </p>

              {rango && rango !== 'S/F' && (
                <span className="shrink-0 font-mono-hud text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded border border-grimoire-bronze/30 dark:border-grimoire-silver/25 bg-grimoire-bronze/10 dark:bg-white/[0.04] text-stone-700 dark:text-indigo-200/85">
                  {rango}
                </span>
              )}
            </div>

            {/* Título en serif editorial */}
            <h4 className="mt-2 font-serif-display text-base sm:text-[17px] font-bold leading-snug text-grimoire-ink dark:text-grimoire-starlight">
              {titulo}
            </h4>

            {/* Filete inferior + botón de detalle */}
            {hasDetails && (
              <div className="mt-3.5 pt-3 border-t border-grimoire-bronze/18 dark:border-grimoire-silver/15 flex items-center justify-between gap-3">
                <span
                  aria-hidden="true"
                  className="font-mono-hud text-[10px] tracking-[0.2em] uppercase text-stone-500 dark:text-indigo-300/50"
                >
                  ◊ Cédula
                </span>

                <button
                  type="button"
                  onClick={() => setIsOpen((prev) => !prev)}
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                  className="inline-flex items-center gap-1.5 cursor-pointer font-mono-hud text-[11px] tracking-[0.15em] uppercase text-grimoire-ink dark:text-grimoire-gold hover:text-grimoire-bronze-dark dark:hover:text-grimoire-cream transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded px-1.5 py-0.5"
                >
                  {isOpen ? 'Ocultar ↑' : 'Ver detalle ✧'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Acordeón de detalles con línea guía vertical */}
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
                  <div className="mt-4 ml-2 sm:ml-5 pl-4 border-l-2 border-grimoire-bronze/45 dark:border-grimoire-silver/35 space-y-2 text-sm leading-relaxed text-stone-700 dark:text-indigo-100/85">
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
