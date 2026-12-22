import { createPortal } from 'react-dom';

const PALETTES = {
  dark: {
    veil: 'linear-gradient(to top, rgba(10, 8, 20, 0.96) 0%, rgba(17, 13, 32, 0.90) 55%, rgba(11, 9, 20, 0.72) 100%)',
    plumeLeft:
      'radial-gradient(ellipse 52% 48% at 45% 52%, rgba(34, 24, 66, 0.92) 0%, rgba(18, 13, 36, 0.78) 46%, rgba(11, 9, 20, 0.25) 74%, transparent 100%)',
    plumeCenter:
      'radial-gradient(ellipse 58% 52% at 50% 48%, rgba(48, 34, 92, 0.90) 0%, rgba(22, 16, 44, 0.80) 48%, rgba(11, 9, 20, 0.30) 76%, transparent 100%)',
    plumeRight:
      'radial-gradient(ellipse 50% 54% at 56% 50%, rgba(92, 74, 148, 0.62) 0%, rgba(30, 22, 58, 0.74) 44%, rgba(11, 9, 20, 0.22) 72%, transparent 100%)',
    wispAccent:
      'radial-gradient(ellipse 40% 55% at 50% 50%, rgba(212, 175, 55, 0.30) 0%, rgba(196, 181, 253, 0.26) 40%, transparent 74%)',
  },
  light: {
    veil: 'linear-gradient(to top, rgba(232, 218, 194, 0.96) 0%, rgba(237, 227, 210, 0.90) 55%, rgba(244, 236, 222, 0.72) 100%)',
    plumeLeft:
      'radial-gradient(ellipse 52% 48% at 45% 52%, rgba(210, 178, 128, 0.90) 0%, rgba(232, 218, 194, 0.78) 48%, rgba(237, 227, 210, 0.28) 76%, transparent 100%)',
    plumeCenter:
      'radial-gradient(ellipse 58% 52% at 50% 48%, rgba(224, 196, 152, 0.92) 0%, rgba(237, 225, 204, 0.80) 48%, rgba(237, 227, 210, 0.30) 76%, transparent 100%)',
    plumeRight:
      'radial-gradient(ellipse 50% 54% at 56% 50%, rgba(186, 146, 86, 0.56) 0%, rgba(224, 204, 172, 0.72) 45%, rgba(237, 227, 210, 0.24) 74%, transparent 100%)',
    wispAccent:
      'radial-gradient(ellipse 40% 55% at 50% 50%, rgba(212, 175, 55, 0.42) 0%, rgba(186, 144, 82, 0.22) 42%, transparent 74%)',
  },
};

/**
 * Bocanada de Incienso Ascendente (Opción B) al cambiar de tema.
 * Múltiples columnas suaves de humo suben en diagonal desde la base,
 * cubren la escena en el pico (~290ms) donde ocurre el cambio de tema
 * y se evaporan hacia arriba (~820ms).
 */
export default function ThemeSmokeTransition({ transition }) {
  if (!transition || typeof document === 'undefined') return null;

  const { id, targetTheme } = transition;
  const palette = PALETTES[targetTheme] ?? PALETTES.dark;

  return createPortal(
    <div
      key={id}
      aria-hidden="true"
      className="fixed inset-0 z-[9998] pointer-events-none overflow-hidden"
    >
      {/* Velo ascendente de incienso */}
      <div
        className="absolute inset-0 theme-incense-veil"
        style={{ background: palette.veil }}
      />

      {/* Columna izquierda subiendo en diagonal hacia la derecha */}
      <div
        className="absolute rounded-full theme-incense-left"
        style={{
          bottom: '-42vh',
          left: '-14vw',
          width: '78vw',
          height: '82vh',
          minWidth: '420px',
          minHeight: '420px',
          background: palette.plumeLeft,
          filter: 'blur(42px)',
        }}
      />

      {/* Voluta central principal */}
      <div
        className="absolute rounded-full theme-incense-center"
        style={{
          bottom: '-48vh',
          left: '12vw',
          width: '82vw',
          height: '90vh',
          minWidth: '460px',
          minHeight: '460px',
          background: palette.plumeCenter,
          filter: 'blur(46px)',
        }}
      />

      {/* Columna derecha subiendo en diagonal hacia la izquierda */}
      <div
        className="absolute rounded-full theme-incense-right"
        style={{
          bottom: '-38vh',
          right: '-14vw',
          width: '76vw',
          height: '84vh',
          minWidth: '420px',
          minHeight: '420px',
          background: palette.plumeRight,
          filter: 'blur(44px)',
        }}
      />

      {/* Bruma luminosa de sahumerio (oro solar / velo lunar) */}
      <div
        className="absolute rounded-full theme-incense-wisp"
        style={{
          bottom: '-34vh',
          left: '26vw',
          width: '52vw',
          height: '76vh',
          minWidth: '300px',
          minHeight: '380px',
          background: palette.wispAccent,
          filter: 'blur(36px)',
        }}
      />
    </div>,
    document.body
  );
}
