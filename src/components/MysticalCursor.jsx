import { useEffect, useState, useRef } from 'react';
import { motion, useSpring } from 'framer-motion';

const SPARK_VECTORS = [
  { dx: -24, dy: -20, glyph: '✦', size: 10 },
  { dx: 22,  dy: -24, glyph: '✧', size: 9 },
  { dx: 28,  dy: 6,   glyph: '✦', size: 8 },
  { dx: -26, dy: 12,  glyph: '✧', size: 9 },
  { dx: 4,   dy: -30, glyph: '·', size: 12 },
  { dx: -6,  dy: 26,  glyph: '·', size: 12 },
];

export default function MysticalCursor() {
  const dotRef = useRef(null);
  const sparkIdRef = useRef(0);
  const [sparks, setSparks] = useState([]);
  const [isHovering, setIsHovering] = useState(false);
  const [isTextElement, setIsTextElement] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isEnabled] = useState(() => {
    if (typeof window === 'undefined') return false;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    return !prefersReducedMotion && hasFinePointer;
  });

  // Física de resorte para el aura
  const springConfig = { stiffness: 180, damping: 22, mass: 0.1 };
  const auraX = useSpring(-100, springConfig);
  const auraY = useSpring(-100, springConfig);

  useEffect(() => {
    if (!isEnabled) return;

    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;

      // Actualización directa del punto por GPU
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${clientX}px, ${clientY}px, 0) translate(-50%, -50%)`;
      }

      auraX.set(clientX);
      auraY.set(clientY);

      if (!isVisible) setIsVisible(true);
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      
      // Detectar si el usuario está sobre un campo de texto o editable
      const isInput = !!target.closest('input, textarea, select, [contenteditable="true"], .cursor-text');
      setIsTextElement(isInput);

      // Detectar elementos interactivos para expandir el aura
      const isInteractive = !!target.closest('a, button, [role="button"], input[type="submit"], input[type="button"], label.cursor-pointer');
      setIsHovering(isInteractive);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    const handlePointerDown = (e) => {
      if (e.target.closest('input, textarea, select')) return;
      const burstId = ++sparkIdRef.current;
      const burst = { id: burstId, x: e.clientX, y: e.clientY };
      setSparks((prev) => [...prev.slice(-3), burst]);
      setTimeout(() => {
        setSparks((prev) => prev.filter((b) => b.id !== burstId));
      }, 580);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseover', handleMouseOver, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [auraX, auraY, isVisible, isEnabled]);

  if (!isEnabled) return null;

  return (
    <>
      <style>{`
        /*  Oculta el cursor del sistema SOLO en dispositivos con mouse real */
        @media (pointer: fine) and (hover: hover) {
          body, a, button, [role="button"] {
            cursor: none !important;
          }
          /* Libera SIEMPRE los campos de texto para permitir seleccionar y editar normalmente */
          input, textarea, select, [contenteditable="true"], .cursor-text {
            cursor: text !important;
          }
        }
      `}</style>

      <div 
        className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden transition-opacity duration-200"
        style={{ opacity: isVisible && !isTextElement ? 1 : 0 }}
        aria-hidden="true"
      >
        {/* Punto central con alta visibilidad y contraste en ambos modos */}
        <div
          ref={dotRef}
          className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-grimoire-ink shadow-[0_0_6px_rgba(36,26,20,0.35)] dark:bg-white dark:shadow-[0_0_8px_rgba(255,255,255,0.9),0_0_15px_rgba(167,139,250,0.8)] will-change-transform"
        />

        {/* Aura magnética exterior */}
        <motion.div
          className={[
            'fixed top-0 left-0 rounded-full pointer-events-none will-change-transform border backdrop-blur-[1px] transition-[border-color,background-color,box-shadow] duration-200',
            isHovering
              ? 'border-grimoire-ink/80 bg-grimoire-bronze/20 shadow-[0_0_16px_rgba(156,122,68,0.28)] dark:border-violet-200/85 dark:bg-purple-500/15 dark:shadow-[0_0_20px_rgba(168,85,247,0.25)]'
              : 'border-grimoire-bronze/75 bg-grimoire-bronze/10 shadow-none dark:border-violet-300/45 dark:bg-purple-500/[0.04]',
          ].join(' ')}
          style={{
            x: auraX,
            y: auraY,
            translateX: '-50%',
            translateY: '-50%',
            width: '2.2rem',
            height: '2.2rem',
          }}
          animate={{
            scale: isHovering ? 1.7 : 1,
          }}
          transition={{
            scale: { type: 'spring', stiffness: 260, damping: 20 },
          }}
        />

        {/* Chispas mágicas doradas al hacer clic */}
        {sparks.map((burst) =>
          SPARK_VECTORS.map((v, idx) => (
            <span
              key={`${burst.id}-${idx}`}
              className="fixed top-0 left-0 pointer-events-none select-none text-grimoire-bronze-dark dark:text-grimoire-gold drop-shadow-[0_0_6px_rgba(212,180,131,0.75)]"
              style={{
                left: `${burst.x}px`,
                top: `${burst.y}px`,
                fontSize: `${v.size}px`,
                lineHeight: 1,
                '--spark-dx': `${v.dx}px`,
                '--spark-dy': `${v.dy}px`,
                animation: 'mystic-spark-burst 550ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
              }}
            >
              {v.glyph}
            </span>
          ))
        )}
      </div>
    </>
  );
}

