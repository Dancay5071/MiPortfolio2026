import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SEAL_THEMES = {
  Carrera: {
    sealBg: 'linear-gradient(145deg, #8E243B 0%, #591122 100%)',
    sealBorder: 'border-[#D4B483]/70',
    sealGlow: 'shadow-[0_4px_14px_rgba(142,36,59,0.45)]',
    glyph: '☉',
    accentText: 'text-[#8C6A36] dark:text-[#D4B483]',
    ribbonColor: 'bg-[#7A2034]/85',
  },
  'Formación Prof.': {
    sealBg: 'linear-gradient(145deg, #6B2D5C 0%, #3E1635 100%)',
    sealBorder: 'border-[#D499B9]/65',
    sealGlow: 'shadow-[0_4px_14px_rgba(107,45,92,0.45)]',
    glyph: '☾',
    accentText: 'text-[#7D3C64] dark:text-[#D499B9]',
    ribbonColor: 'bg-[#5E2750]/85',
  },
  Curso: {
    sealBg: 'linear-gradient(145deg, #2F3E75 0%, #1B244A 100%)',
    sealBorder: 'border-[#B8C1EC]/60',
    sealGlow: 'shadow-[0_4px_14px_rgba(47,62,117,0.4)]',
    glyph: '✧',
    accentText: 'text-[#475585] dark:text-[#B8C1EC]',
    ribbonColor: 'bg-[#2D3A6E]/85',
  },
};

function ScrollRoller({ position = 'top' }) {
  return (
    <div
      aria-hidden="true"
      className={[
        'relative h-3 w-full rounded-full flex items-center justify-between',
        'border border-[#8A6D46]/45',
        position === 'top' ? 'shadow-[0_3px_10px_rgba(0,0,0,0.28)]' : 'shadow-[0_-2px_10px_rgba(0,0,0,0.22)]',
      ].join(' ')}
      style={{
        background:
          'linear-gradient(180deg, #C8A97E 0%, #8C6A3E 45%, #5C4324 100%)',
      }}
    >
      {/* Remates laterales del rodillo */}
      <span className="-ml-1.5 w-3.5 h-4 rounded-sm bg-gradient-to-b from-[#E5C99B] to-[#6E502B] border border-[#4A351B]" />
      <span className="-mr-1.5 w-3.5 h-4 rounded-sm bg-gradient-to-b from-[#E5C99B] to-[#6E502B] border border-[#4A351B]" />
    </div>
  );
}

/**
 * Pergamino enrollado con sello de lacre para Educación.
 * Al hacer clic se desenrolla suavemente revelando el contenido en papel antiguo.
 */
export default function ParchmentScroll({
  tipo = 'Curso',
  titulo,
  institucion,
  rango,
  descripcion,
  defaultOpen = false,
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const theme = SEAL_THEMES[tipo] || SEAL_THEMES.Curso;

  const descriptionLines = String(descripcion || '')
    .split(/\n|-/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <article className="relative w-full">
      {/* Rodillo superior */}
      <ScrollRoller position="top" />

      {/* Cuerpo del pergamino (cabecera siempre visible) */}
      <div
        className="relative mx-1.5 border-x border-[#8A6D46]/40 transition-shadow duration-300"
        style={{
          backgroundColor: 'var(--book-page)',
          color: 'var(--book-ink)',
          boxShadow: 'inset 0 0 28px rgba(120, 86, 42, 0.18)',
        }}
      >
        {/* Cinta horizontal decorativa cuando está cerrado */}
        {!isOpen && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-9 w-1.5 opacity-60 ${theme.ribbonColor}`}
          />
        )}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="group relative w-full text-left px-4 sm:px-6 py-4 flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
        >
          <div className="flex items-center gap-4 min-w-0">
            {/* Sello de lacre */}
            <div
              aria-hidden="true"
              className={[
                'relative w-11 h-11 shrink-0 rounded-full flex items-center justify-center',
                'border-2 text-amber-100 text-base select-none',
                'transition-transform duration-300 group-hover:scale-105',
                theme.sealBorder,
                theme.sealGlow,
              ].join(' ')}
              style={{ background: theme.sealBg }}
            >
              <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                {theme.glyph}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono-hud text-[10px] tracking-[0.2em] uppercase text-[#7A5930]">
                  {tipo}
                </span>
                {rango && (
                  <span className="font-mono-hud text-[10px] tracking-wider text-[#6E533B]">
                    · {rango}
                  </span>
                )}
              </div>

              <h4 className="font-serif-display text-base sm:text-lg font-bold text-[#241A14] leading-snug mt-0.5">
                {titulo}
              </h4>

              <p className="text-xs sm:text-sm text-[#4A382B] font-medium truncate">
                {institucion}
              </p>
            </div>
          </div>

          {/* Indicador de acción */}
          <span
            className={[
              'shrink-0 font-mono-hud text-[10px] tracking-[0.18em] uppercase',
              'px-2.5 py-1 rounded-full border border-[#8A6D46]/35',
              'text-[#4A382B] bg-[#8A6D46]/10 group-hover:bg-[#8A6D46]/20 transition-colors',
            ].join(' ')}
          >
            {isOpen ? 'Enrollar ↑' : 'Desenrollar ✧'}
          </span>
        </button>

        {/* Contenido desenrollable */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="px-5 sm:px-8 pb-6 pt-2 border-t border-[#8A6D46]/25">
                {/* Divisor sutil */}
                <div className="flex items-center gap-3 mb-3" aria-hidden="true">
                  <span className="h-px flex-1 bg-[#8A6D46]/30" />
                  <span className="text-[11px] text-[#8A6D46]">✧ ☾ ✧</span>
                  <span className="h-px flex-1 bg-[#8A6D46]/30" />
                </div>

                {descriptionLines.length > 0 ? (
                  <div className="space-y-2 text-sm leading-relaxed text-[#2D211A]">
                    {descriptionLines.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm italic text-[#6E533B]">
                    Certificación / formación acreditada en {institucion}.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Rodillo inferior */}
      <ScrollRoller position="bottom" />
    </article>
  );
}
