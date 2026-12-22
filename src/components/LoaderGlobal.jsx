import { motion } from 'framer-motion';
import CatHeadLoader from './CatHeadLoader';

export default function LoaderGlobal() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center w-screen h-screen bg-[var(--bg-canvas)]"
      aria-label="Cargando aplicación…"
      role="status"
    >
      {/* Aura solar/astral dual-theme */}
      <div
        aria-hidden="true"
        className="absolute w-96 h-96 rounded-full pointer-events-none opacity-80 dark:opacity-100"
        style={{
          background:
            'radial-gradient(circle, rgba(212,175,55,0.14) 0%, rgba(156,122,68,0.06) 45%, transparent 72%)',
          filter: 'blur(55px)',
        }}
      />

      {/* Constelación del Gato Familiar */}
      <div className="relative flex items-center justify-center">
        <CatHeadLoader size="lg" />
      </div>

      {/* Etiqueta editorial */}
      <div className="mt-8 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="h-px w-8 bg-gradient-to-r from-transparent to-grimoire-bronze/60 dark:to-grimoire-gold/50"
        />
        <p className="font-serif-display text-[11px] tracking-[0.38em] uppercase text-grimoire-ink/75 dark:text-grimoire-gold/80">
          Iniciando ✧
        </p>
        <span
          aria-hidden="true"
          className="h-px w-8 bg-gradient-to-l from-transparent to-grimoire-bronze/60 dark:to-grimoire-gold/50"
        />
      </div>
    </motion.div>
  );
}
