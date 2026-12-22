import { createPortal } from 'react-dom';

const RING_PALETTES = {
  dark: {
    // Gradientes suaves multi-stop (sin filter: blur) para cero costo de rasterización en GPU
    ring: 'radial-gradient(circle, transparent 0%, transparent 62%, rgba(44, 30, 88, 0.16) 72%, rgba(76, 56, 138, 0.44) 82%, rgba(167, 139, 250, 0.38) 88%, rgba(28, 20, 56, 0.24) 94%, transparent 100%)',
    wisp: 'radial-gradient(ellipse 52% 48% at 50% 50%, transparent 0%, transparent 60%, rgba(212, 175, 55, 0.14) 74%, rgba(196, 181, 253, 0.28) 86%, rgba(112, 92, 168, 0.12) 94%, transparent 100%)',
  },
  light: {
    ring: 'radial-gradient(circle, transparent 0%, transparent 62%, rgba(196, 158, 98, 0.16) 72%, rgba(196, 158, 98, 0.42) 82%, rgba(212, 175, 55, 0.36) 88%, rgba(237, 227, 210, 0.22) 94%, transparent 100%)',
    wisp: 'radial-gradient(ellipse 52% 48% at 50% 50%, transparent 0%, transparent 60%, rgba(212, 175, 55, 0.18) 74%, rgba(186, 144, 82, 0.28) 86%, rgba(237, 227, 210, 0.12) 94%, transparent 100%)',
  },
};

/**
 * Aro de humo translúcido con centro hueco que acompaña la expansión radial
 * desde el botón Sol/Luna sin tapar ni ocultar nunca el contenido de la pantalla.
 * Usa únicamente gradientes radiales suaves (sin CSS filter: blur) para máxima fluidez.
 */
export default function ThemeSmokeTransition({ transition }) {
  if (!transition || typeof document === 'undefined') return null;

  const { id, x, y, radius, targetTheme, useViewTransition } = transition;
  const palette = RING_PALETTES[targetTheme] ?? RING_PALETTES.dark;
  const diameter = Math.ceil(radius * 2.18);

  return createPortal(
    <div
      key={id}
      aria-hidden="true"
      className={[
        'fixed inset-0 z-[9998] pointer-events-none overflow-hidden',
        useViewTransition ? 'theme-smoke-vt-layer' : 'theme-smoke-fallback-layer',
      ].join(' ')}
      style={{
        '--vt-x': `${x}px`,
        '--vt-y': `${y}px`,
      }}
    >
      {/* Aro principal de niebla suave con centro 100% transparente */}
      <div
        className="absolute rounded-full"
        style={{
          left: `${x}px`,
          top: `${y}px`,
          width: `${diameter}px`,
          height: `${diameter}px`,
          marginLeft: `${-diameter / 2}px`,
          marginTop: `${-diameter / 2}px`,
          background: palette.ring,
        }}
      />

      {/* Voluta ligeramente ovalada para que el borde del humo sea orgánico */}
      <div
        className="absolute rounded-full"
        style={{
          left: `${x}px`,
          top: `${y}px`,
          width: `${Math.ceil(diameter * 1.04)}px`,
          height: `${Math.ceil(diameter * 0.96)}px`,
          marginLeft: `${-Math.ceil(diameter * 1.04) / 2}px`,
          marginTop: `${-Math.ceil(diameter * 0.96) / 2}px`,
          background: palette.wisp,
          transform: 'rotate(-16deg)',
        }}
      />
    </div>,
    document.body
  );
}
