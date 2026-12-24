const VARIANTS = {
  success: {
    border:     'border-emerald-800/35 dark:border-emerald-500/25',
    shadow:     'shadow-[0_12px_30px_rgba(36,26,20,0.16)] dark:shadow-[0_0_24px_rgba(16,185,129,0.14),0_10px_40px_-10px_rgba(0,0,0,0.55)]',
    icon:       '◊',
    iconClass:  'text-emerald-800 dark:text-emerald-400/90 animate-pulse text-[11px]',
    dot:        'bg-emerald-800/12 border border-emerald-800/25 dark:bg-emerald-500/18 dark:border-transparent',
    textClass:  'text-grimoire-ink dark:text-emerald-100/90',
    label:      'ÉXITO',
    labelClass: 'text-emerald-800/80 dark:text-emerald-400/70',
  },
  error: {
    border:     'border-rose-800/35 dark:border-rose-500/25',
    shadow:     'shadow-[0_12px_30px_rgba(36,26,20,0.16)] dark:shadow-[0_0_24px_rgba(244,63,94,0.12),0_10px_40px_-10px_rgba(0,0,0,0.55)]',
    icon:       '☽',
    iconClass:  'text-rose-800 dark:text-rose-400/85 text-sm leading-none',
    dot:        'bg-rose-800/12 border border-rose-800/25 dark:bg-rose-500/15 dark:border-transparent',
    textClass:  'text-grimoire-ink dark:text-rose-200/90',
    label:      'ERROR',
    labelClass: 'text-rose-800/80 dark:text-rose-400/70',
  },
  info: {
    border:     'border-grimoire-bronze/45 dark:border-indigo-400/25',
    shadow:     'shadow-[0_12px_30px_rgba(36,26,20,0.16)] dark:shadow-[0_0_20px_rgba(99,102,241,0.12),0_10px_40px_-10px_rgba(0,0,0,0.55)]',
    icon:       '✧',
    iconClass:  'text-grimoire-bronze-dark dark:text-indigo-300/85 text-xs leading-none',
    dot:        'bg-grimoire-bronze/15 border border-grimoire-bronze/30 dark:bg-indigo-500/15 dark:border-transparent',
    textClass:  'text-grimoire-ink dark:text-indigo-100/90',
    label:      'INFO',
    labelClass: 'text-grimoire-bronze-dark dark:text-indigo-300/70',
  },
  demo: {
    border:     'border-grimoire-bronze/55 dark:border-violet-400/30',
    shadow:     'shadow-[0_12px_30px_rgba(36,26,20,0.16)] dark:shadow-[0_0_28px_rgba(139,92,246,0.18),0_10px_40px_-10px_rgba(0,0,0,0.55)]',
    icon:       '◈',
    iconClass:  'text-grimoire-bronze-dark dark:text-violet-300/90 text-xs animate-pulse',
    dot:        'bg-grimoire-bronze/15 border border-grimoire-bronze/35 dark:bg-violet-500/20 dark:border-transparent',
    textClass:  'text-grimoire-ink dark:text-violet-100/90',
    label:      'DEMO',
    labelClass: 'text-grimoire-bronze-dark dark:text-violet-300/75',
  },
};

export default function Toast({ message, type = 'info' }) {
  const v = VARIANTS[type] ?? VARIANTS.info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'relative overflow-hidden',
        'rounded-xl',
        'px-4 py-3',
        'bg-grimoire-ivory/95 dark:bg-[#0B0914]/90',
        'backdrop-blur-xl',
        `border ${v.border}`,
        v.shadow,
        'flex items-center gap-3',
        'max-w-[420px] min-w-[220px]',
        'pointer-events-auto',
        'mystic-toast-enter',
      ].join(' ')}
    >
      {/* Filete superior sutil */}
      <div
        className="absolute top-0 left-6 right-6 h-px pointer-events-none bg-gradient-to-r from-transparent via-grimoire-bronze/45 dark:via-violet-200/20 to-transparent"
        aria-hidden="true"
      />

      <span
        className={`relative flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${v.dot}`}
        aria-hidden="true"
      >
        <span className={v.iconClass}>{v.icon}</span>
      </span>

      {/* Cuerpo del mensaje */}
      <div className="flex-1 min-w-0">
        <p className={`text-[9px] font-mono-hud font-semibold tracking-[0.24em] uppercase leading-none mb-1 ${v.labelClass}`}>
          {v.label}
        </p>
        <p className={`text-sm font-sans-body font-medium dark:font-normal tracking-wide leading-snug truncate ${v.textClass}`}>
          {message}
        </p>
      </div>

      {type === 'demo' && (
        <span
          className="flex-shrink-0 text-[8px] font-mono-hud tracking-widest text-stone-600 dark:text-violet-300/50 uppercase border-l border-grimoire-bronze/30 dark:border-violet-500/20 pl-3"
          aria-hidden="true"
        >
          Solo<br />lectura
        </span>
      )}
    </div>
  );
}
