import { createPortal } from 'react-dom';

const PALETTES = {
  dark: {
    veil: 'radial-gradient(circle at var(--smoke-x) var(--smoke-y), rgba(17, 13, 30, 0.94) 0%, rgba(11, 9, 20, 0.90) 58%, rgba(8, 6, 16, 0.84) 100%)',
    plumeA:
      'radial-gradient(ellipse 56% 48% at 46% 52%, rgba(36, 26, 68, 0.92) 0%, rgba(20, 15, 38, 0.78) 42%, rgba(11, 9, 20, 0.35) 70%, transparent 100%)',
    plumeB:
      'radial-gradient(ellipse 46% 58% at 55% 46%, rgba(112, 92, 168, 0.50) 0%, rgba(44, 32, 82, 0.62) 40%, rgba(15, 11, 28, 0.25) 68%, transparent 100%)',
    halo:
      'radial-gradient(circle, rgba(212, 175, 55, 0.36) 0%, rgba(196, 181, 253, 0.24) 36%, transparent 72%)',
  },
  light: {
    veil: 'radial-gradient(circle at var(--smoke-x) var(--smoke-y), rgba(237, 227, 210, 0.95) 0%, rgba(230, 216, 193, 0.90) 58%, rgba(220, 203, 175, 0.84) 100%)',
    plumeA:
      'radial-gradient(ellipse 56% 48% at 46% 52%, rgba(212, 182, 134, 0.88) 0%, rgba(232, 218, 194, 0.78) 44%, rgba(237, 227, 210, 0.36) 72%, transparent 100%)',
    plumeB:
      'radial-gradient(ellipse 46% 58% at 55% 46%, rgba(186, 144, 82, 0.48) 0%, rgba(222, 202, 168, 0.60) 42%, rgba(237, 227, 210, 0.24) 70%, transparent 100%)',
    halo:
      'radial-gradient(circle, rgba(212, 175, 55, 0.45) 0%, rgba(186, 144, 82, 0.24) 38%, transparent 72%)',
  },
};

/**
 * Velo de Niebla Radial al cambiar de tema (Noche Cósmica <-> Manuscrito Solar).
 * Nace desde las coordenadas exactas del botón Sol/Luna, cubre suavemente la escena
 * en el pico (~270ms) donde ocurre el cambio de tema y se disipa en bruma (~720ms).
 */
export default function ThemeSmokeTransition({ transition }) {
  if (!transition || typeof document === 'undefined') return null;

  const { id, x, y, targetTheme } = transition;
  const palette = PALETTES[targetTheme] ?? PALETTES.dark;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const maxDist = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
  const plumeDiameter = Math.ceil(maxDist * 2.5);

  return createPortal(
    <div
      key={id}
      aria-hidden="true"
      className="fixed inset-0 z-[9998] pointer-events-none overflow-hidden"
      style={{
        '--smoke-x': `${x}px`,
        '--smoke-y': `${y}px`,
      }}
    >
      {/* Velo atmosférico suave */}
      <div
        className="absolute inset-0 theme-smoke-veil"
        style={{ background: palette.veil }}
      />

      {/* Voluta principal de humo expandiéndose desde el botón */}
      <div
        className="absolute rounded-full theme-smoke-plume-a"
        style={{
          left: `${x}px`,
          top: `${y}px`,
          width: `${plumeDiameter}px`,
          height: `${plumeDiameter}px`,
          marginLeft: `${-plumeDiameter / 2}px`,
          marginTop: `${-plumeDiameter / 2}px`,
          background: palette.plumeA,
          filter: 'blur(38px)',
        }}
      />

      {/* Segunda voluta asimétrica en contra-giro para textura orgánica de incienso */}
      <div
        className="absolute rounded-full theme-smoke-plume-b"
        style={{
          left: `${x}px`,
          top: `${y}px`,
          width: `${Math.ceil(plumeDiameter * 1.08)}px`,
          height: `${Math.ceil(plumeDiameter * 0.94)}px`,
          marginLeft: `${-Math.ceil(plumeDiameter * 1.08) / 2}px`,
          marginTop: `${-Math.ceil(plumeDiameter * 0.94) / 2}px`,
          background: palette.plumeB,
          filter: 'blur(46px)',
        }}
      />

      {/* Destello solar/lunar alrededor del botón origen */}
      <div
        className="absolute rounded-full theme-smoke-halo"
        style={{
          left: `${x}px`,
          top: `${y}px`,
          width: '420px',
          height: '420px',
          marginLeft: '-210px',
          marginTop: '-210px',
          background: palette.halo,
          filter: 'blur(24px)',
        }}
      />
    </div>,
    document.body
  );
}
