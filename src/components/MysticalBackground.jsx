const MAGIC_MOTES = [
  { left: '8%',  top: '82%', size: 3, dur: '11s', delay: '0s',    dx: '16px',  gold: true },
  { left: '16%', top: '68%', size: 2, dur: '14s', delay: '-3s',   dx: '-14px', gold: false },
  { left: '24%', top: '88%', size: 3, dur: '12s', delay: '-6s',   dx: '20px',  gold: true },
  { left: '33%', top: '76%', size: 2, dur: '15s', delay: '-2s',   dx: '-18px', gold: true },
  { left: '42%', top: '90%', size: 2, dur: '13s', delay: '-8s',   dx: '12px',  gold: false },
  { left: '53%', top: '80%', size: 3, dur: '16s', delay: '-4s',   dx: '-16px', gold: true },
  { left: '62%', top: '86%', size: 2, dur: '11s', delay: '-9s',   dx: '18px',  gold: false },
  { left: '71%', top: '74%', size: 3, dur: '14s', delay: '-1s',   dx: '-20px', gold: true },
  { left: '80%', top: '88%', size: 2, dur: '12s', delay: '-5s',   dx: '14px',  gold: true },
  { left: '89%', top: '78%', size: 3, dur: '15s', delay: '-7s',   dx: '-15px', gold: false },
  { left: '12%', top: '42%', size: 2, dur: '17s', delay: '-10s',  dx: '12px',  gold: true },
  { left: '29%', top: '34%', size: 2, dur: '16s', delay: '-4.5s', dx: '-12px', gold: false },
  { left: '68%', top: '38%', size: 2, dur: '18s', delay: '-11s',  dx: '15px',  gold: true },
  { left: '85%', top: '46%', size: 2, dur: '15s', delay: '-2.5s', dx: '-16px', gold: true },
  { left: '48%', top: '26%', size: 2, dur: '19s', delay: '-6.5s', dx: '10px',  gold: false },
  { left: '93%', top: '62%', size: 3, dur: '13s', delay: '-3.5s', dx: '-12px', gold: true },
];

function AstrolabeBackdrop() {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 600 600"
        fill="none"
        className="w-[92vmin] h-[92vmin] max-w-[840px] max-h-[840px] text-grimoire-bronze/[0.13] dark:text-grimoire-gold/[0.085]"
      >
        {/* Anillo exterior rotando lentamente en sentido horario */}
        <g
          className="origin-center motion-reduce:animate-none"
          style={{ animation: 'astrolabe-spin 150s linear infinite', transformOrigin: '300px 300px' }}
        >
          <circle cx="300" cy="300" r="275" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 7" />
          <circle cx="300" cy="300" r="258" stroke="currentColor" strokeWidth="0.7" />
          {/* 12 marcas cardinales / zodiacales */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 300 + Math.cos(angle) * 248;
            const y1 = 300 + Math.sin(angle) * 248;
            const x2 = 300 + Math.cos(angle) * 268;
            const y2 = 300 + Math.sin(angle) * 268;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="currentColor"
                strokeWidth={i % 3 === 0 ? '1.2' : '0.7'}
              />
            );
          })}
          {/* Pequeñas lunas cardinales */}
          <circle cx="300" cy="42" r="4" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="300" cy="558" r="4" fill="currentColor" fillOpacity="0.6" />
          <circle cx="42" cy="300" r="3" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="558" cy="300" r="3" stroke="currentColor" strokeWidth="0.9" />
        </g>

        {/* Geometría interior alquímica rotando en sentido antihorario */}
        <g
          className="origin-center motion-reduce:animate-none"
          style={{ animation: 'astrolabe-spin-reverse 200s linear infinite', transformOrigin: '300px 300px' }}
        >
          <circle cx="300" cy="300" r="196" stroke="currentColor" strokeWidth="0.8" />
          <circle cx="300" cy="300" r="142" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 5" />
          {/* Estrella geométrica de 8 puntas (dos cuadrados rotados) */}
          <rect
            x="162"
            y="162"
            width="276"
            height="276"
            stroke="currentColor"
            strokeWidth="0.6"
            opacity="0.7"
          />
          <rect
            x="162"
            y="162"
            width="276"
            height="276"
            transform="rotate(45 300 300)"
            stroke="currentColor"
            strokeWidth="0.6"
            opacity="0.7"
          />
          {/* Ejes finos */}
          <line x1="300" y1="90" x2="300" y2="510" stroke="currentColor" strokeWidth="0.5" opacity="0.55" />
          <line x1="90" y1="300" x2="510" y2="300" stroke="currentColor" strokeWidth="0.5" opacity="0.55" />
        </g>
      </svg>
    </div>
  );
}

export default function MysticalBackground() {
  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none select-none transition-colors duration-300"
      style={{ zIndex: -10, background: 'var(--bg-canvas)' }}
      aria-hidden="true"
    >
      {/* Halo solar cálido exclusivo del Modo Claro (Manuscrito Solar) */}
      <div
        className="absolute inset-0 opacity-100 dark:opacity-0 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(ellipse at 20% 10%, rgba(212, 180, 131, 0.16) 0%, transparent 55%), radial-gradient(ellipse at 85% 85%, rgba(180, 136, 68, 0.10) 0%, transparent 55%)',
        }}
        aria-hidden="true"
      />

      {/* Fallback para móviles (Modo Oscuro) */}
      <div
        className="absolute inset-0 md:hidden opacity-0 dark:opacity-100 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(ellipse at top, rgba(109, 40, 217, 0.15) 0%, transparent 60%), radial-gradient(ellipse at bottom, rgba(30, 27, 75, 0.2) 0%, transparent 60%)',
        }}
        aria-hidden="true"
      />

      {/* Nebulosas cósmicas (Modo Oscuro) */}
      <div
        className="hidden md:block absolute rounded-full opacity-0 dark:opacity-100 transition-opacity duration-500 motion-reduce:animate-none"
        style={{
          width: '65vw',
          height: '65vw',
          maxWidth: '800px',
          maxHeight: '800px',
          bottom: '-10%',
          left: '-10%',
          background: 'radial-gradient(circle at center, rgba(109, 40, 217, 0.14) 0%, rgba(109, 40, 217, 0.05) 45%, transparent 72%)',
          filter: 'blur(110px)',
          animation: 'mystic-drift-1 28s ease-in-out infinite alternate',
          willChange: 'transform',
        }}
      />

      <div
        className="hidden md:block absolute rounded-full opacity-0 dark:opacity-100 transition-opacity duration-500 motion-reduce:animate-none"
        style={{
          width: '70vw',
          height: '70vw',
          maxWidth: '900px',
          maxHeight: '900px',
          bottom: '-15%',
          right: '-8%',
          background: 'radial-gradient(circle at center, rgba(55, 48, 163, 0.12) 0%, rgba(55, 48, 163, 0.04) 48%, transparent 72%)',
          filter: 'blur(110px)',
          animation: 'mystic-drift-2 34s ease-in-out infinite alternate',
          willChange: 'transform',
        }}
      />

      <div
        className="hidden md:block absolute rounded-full opacity-0 dark:opacity-100 transition-opacity duration-500 motion-reduce:animate-none"
        style={{
          width: '50vw',
          height: '50vw',
          maxWidth: '650px',
          maxHeight: '650px',
          top: '10%',
          right: '5%',
          background: 'radial-gradient(circle at center, rgba(134, 25, 143, 0.09) 0%, rgba(134, 25, 143, 0.03) 50%, transparent 70%)',
          filter: 'blur(120px)',
          animation: 'mystic-drift-3 24s ease-in-out infinite alternate',
          willChange: 'transform',
        }}
      />

      <div
        className="hidden md:block absolute rounded-full opacity-0 dark:opacity-100 transition-opacity duration-500 motion-reduce:animate-none"
        style={{
          width: '80vw',
          height: '80vw',
          maxWidth: '1000px',
          maxHeight: '1000px',
          top: '25%',
          left: '10%',
          background: 'radial-gradient(circle at center, rgba(30, 27, 75, 0.10) 0%, rgba(15, 23, 42, 0.06) 55%, transparent 75%)',
          filter: 'blur(150px)',
          animation: 'mystic-drift-4 40s ease-in-out infinite alternate',
          willChange: 'transform',
        }}
      />

      {/* Astrolabio / Círculo Alquímico rotatorio */}
      <AstrolabeBackdrop />

      {/* Volutas de humo de incienso ascendentes (100% GPU: transform + opacity) */}
      <div
        className="absolute -bottom-24 -left-24 w-[62vw] h-[42vh] max-w-[760px] rounded-full blur-3xl motion-reduce:animate-none"
        style={{
          background: 'var(--smoke-primary)',
          animation: 'mystic-smoke-rise 22s ease-in-out infinite',
          willChange: 'transform, opacity',
        }}
      />
      <div
        className="absolute -bottom-28 right-[-10%] w-[58vw] h-[44vh] max-w-[720px] rounded-full blur-3xl motion-reduce:animate-none"
        style={{
          background: 'var(--smoke-secondary)',
          animation: 'mystic-smoke-rise 27s ease-in-out -9s infinite',
          willChange: 'transform, opacity',
        }}
      />
      <div
        className="hidden md:block absolute -bottom-20 left-[22%] w-[52vw] h-[36vh] max-w-[640px] rounded-full blur-3xl motion-reduce:animate-none"
        style={{
          background: 'var(--smoke-secondary)',
          animation: 'mystic-smoke-rise 31s ease-in-out -17s infinite',
          willChange: 'transform, opacity',
        }}
      />

      {/* Motas de polvo mágico flotante */}
      <div className="absolute inset-0 motion-reduce:hidden">
        {MAGIC_MOTES.map((mote, i) => (
          <span
            key={i}
            className={[
              'absolute rounded-full',
              mote.gold
                ? 'bg-grimoire-bronze/65 dark:bg-grimoire-gold/80 shadow-[0_0_6px_rgba(212,180,131,0.55)]'
                : 'bg-grimoire-bronze/45 dark:bg-violet-300/75 shadow-[0_0_6px_rgba(196,181,253,0.5)]',
            ].join(' ')}
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              '--mote-dx': mote.dx,
              animation: `mystic-mote-float ${mote.dur} ease-in-out ${mote.delay} infinite`,
              willChange: 'transform, opacity',
            }}
          />
        ))}
      </div>

      {/* Grano sutil de papel / estrella */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -5,
          pointerEvents: 'none',
          opacity: 0.035,
          mixBlendMode: 'soft-light',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23grain)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '300px 300px',
        }}
      />
    </div>
  );
}
