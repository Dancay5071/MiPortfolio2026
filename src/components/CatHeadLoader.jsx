import { useId } from 'react';

const SIZE_MAP = {
  sm: { w: 20, h: 20 },
  md: { w: 64, h: 64 },
  lg: { w: 132, h: 132 },
};

const STELLAR_NODES = [
  { cx: 20, cy: 19, r: 1.7, delay: '0s', label: 'ear-left' },
  { cx: 68, cy: 19, r: 1.7, delay: '0.8s', label: 'ear-right' },
  { cx: 44, cy: 61, r: 1.4, delay: '1.5s', label: 'chin' },
  { cx: 29, cy: 33, r: 1.0, delay: '0.3s', label: 'ear-base-l' },
  { cx: 59, cy: 33, r: 1.0, delay: '1.1s', label: 'ear-base-r' },
  { cx: 44, cy: 48, r: 0.9, delay: '0.6s', label: 'nose' },
  { cx: 15, cy: 49, r: 0.8, delay: '1.3s', label: 'whisker-l' },
  { cx: 73, cy: 49, r: 0.8, delay: '0.4s', label: 'whisker-r' },
];

export default function CatHeadLoader({ size = 'md', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const { w, h } = SIZE_MAP[size] ?? SIZE_MAP.md;

  const filterId = `mystic-cat-glow-${uid}`;
  const glowStarId = `mystic-star-glow-${uid}`;
  const isCompact = size === 'sm';

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`mystic-cat-loader mystic-cat-loader--${size} ${isCompact ? 'text-current' : 'text-grimoire-ink dark:text-grimoire-gold'}${className ? ` ${className}` : ''}`}
      aria-label="Cargando…"
      role="img"
      overflow="visible"
    >
      <defs>
        <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.1" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id={glowStarId} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="1.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Anillo astrológico exterior con marcas cardinales */}
      <g className="mystic-cat-halo" stroke="currentColor">
        <circle
          cx="44"
          cy="44"
          r="40"
          strokeOpacity="0.34"
          strokeWidth="0.7"
          strokeDasharray="2.5 5.5"
        />
        <line x1="44" y1="1.5" x2="44" y2="6" strokeOpacity="0.55" strokeWidth="0.9" />
        <line x1="44" y1="82" x2="44" y2="86.5" strokeOpacity="0.55" strokeWidth="0.9" />
        <line x1="1.5" y1="44" x2="6" y2="44" strokeOpacity="0.55" strokeWidth="0.9" />
        <line x1="82" y1="44" x2="86.5" y2="44" strokeOpacity="0.55" strokeWidth="0.9" />
      </g>

      {/* Órbita fina interior en contra-rotación */}
      <circle
        cx="44"
        cy="44"
        r="34"
        stroke="currentColor"
        strokeOpacity="0.20"
        strokeWidth="0.55"
        strokeDasharray="1.2 7"
        className="mystic-cat-halo mystic-cat-halo--inner"
      />

      {/* Silueta grabada del Gato Familiar */}
      <g
        filter={isCompact ? undefined : `url(#${filterId})`}
        stroke="currentColor"
        strokeOpacity="0.88"
        strokeWidth={isCompact ? '2.2' : '1.05'}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mystic-cat-silhouette"
      >
        {/* Rostro y orejas puntiagudas */}
        <ellipse cx="44" cy="46" rx="18" ry="14.5" />
        <polyline points="28,36 20,19 35,33" />
        <polyline points="60,36 68,19 53,33" />

        {/* Líneas internas de constelación en orejas y frente */}
        {!isCompact && (
          <>
            <path d="M29,34 Q44,29 59,34" strokeWidth="0.55" strokeDasharray="1.8 3" strokeOpacity="0.45" />
            <line x1="22.5" y1="23.5" x2="29" y2="33" strokeWidth="0.5" strokeOpacity="0.38" />
            <line x1="65.5" y1="23.5" x2="59" y2="33" strokeWidth="0.5" strokeOpacity="0.38" />
          </>
        )}

        {/* Luna creciente en la frente del familiar */}
        <path
          d="M45.8 36.2 A3.4 3.4 0 1 0 45.8 42.4 A2.65 2.65 0 1 1 45.8 36.2 Z"
          fill="currentColor"
          fillOpacity="0.85"
          stroke="none"
        />

        {/* Nariz geométrica */}
        <polygon points="44,48 42,50.5 46,50.5" strokeOpacity="0.80" strokeWidth={isCompact ? '1.4' : '0.8'} />

        {/* Bigotes finos */}
        <line x1="15" y1="49" x2="31" y2="50" strokeOpacity="0.60" />
        <line x1="17" y1="53" x2="31" y2="52" strokeOpacity="0.45" />
        <line x1="73" y1="49" x2="57" y2="50" strokeOpacity="0.60" />
        <line x1="71" y1="53" x2="57" y2="52" strokeOpacity="0.45" />
      </g>

      {/* Nodos estelares titilantes */}
      {!isCompact && (
        <g filter={`url(#${glowStarId})`}>
          {STELLAR_NODES.map(({ cx, cy, r, delay, label }) => (
            <circle
              key={label}
              cx={cx}
              cy={cy}
              r={r}
              fill="currentColor"
              fillOpacity="0.92"
              className="mystic-cat-star"
              style={{ animationDelay: delay }}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
