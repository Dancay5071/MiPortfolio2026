import React, { useState, useEffect, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import MagneticButton from './MagneticButton';
import { useTheme } from '../hooks/useTheme';
import ThemeSmokeTransition from './ThemeSmokeTransition';

const VEIL_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.25, ease: 'easeIn', delay: 0.1 },
  },
};

const NAV_LIST_VARIANTS = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.15,
    },
  },
  exit: {
    transition: { staggerChildren: 0.04, staggerDirection: -1 },
  },
};

const NAV_ITEM_VARIANTS = {
  hidden: {
    opacity: 0,
    y: 22,
    filter: 'blur(4px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.50, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    opacity: 0,
    y: -10,
    filter: 'blur(3px)',
    transition: { duration: 0.20, ease: 'easeIn' },
  },
};

function SealButton({ isOpen, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
      aria-expanded={isOpen}
      aria-controls="mystical-mobile-nav"
      className={[
        'lg:hidden relative z-[60] rounded-md',
        'w-9 h-9 flex flex-col items-end justify-center gap-[5px]',
        'cursor-pointer',
        'transition-opacity duration-300',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0914]',
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className="block h-px bg-stone-800 dark:bg-indigo-200 rounded-full origin-right transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          width: '2rem',
          transform: isOpen
            ? 'rotate(-40deg) translateY(1px) scaleX(0.85)'
            : 'rotate(0deg) translateY(0) scaleX(1)',
          opacity: isOpen ? 0.85 : 1,
        }}
      />
      <span
        aria-hidden="true"
        className="block h-px bg-stone-700/75 dark:bg-indigo-300/70 rounded-full transition-all duration-400 ease-out"
        style={{
          width: '1.5rem',
          opacity: isOpen ? 0 : 1,
          transform: isOpen ? 'scaleX(0)' : 'scaleX(1)',
        }}
      />
      <span
        aria-hidden="true"
        className="block h-px bg-stone-800 dark:bg-indigo-200 rounded-full origin-right transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          width: '1rem',
          transform: isOpen
            ? 'rotate(40deg) translateY(-1px) scaleX(2.15)'
            : 'rotate(0deg) translateY(0) scaleX(1)',
          opacity: isOpen ? 0.85 : 1,
        }}
      />
    </button>
  );
}

function MysticalMobileMenu({ isOpen, onClose, navItems, activeTab, setActiveTab, session }) {
  const menuRef = React.useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const focusable = menuRef.current?.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable && focusable.length > 0) {
      setTimeout(() => focusable[0].focus(), 100);
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Tab') {
        const focusableElements = menuRef.current?.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusableElements || focusableElements.length === 0) return;
        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleNav = (id) => {
    onClose();
    // Esperar a que cierre el menú antes de montar la pestaña (fluidez móvil)
    setTimeout(() => {
      setActiveTab(id);
    }, 150);
  };

  // Todos los items
  const allItems = [
    ...navItems,
    ...(session ? [{ id: 'admin', label: 'Admin' }] : [{ id: 'admin', label: 'Login' }]),
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="mystical-mobile-nav"
          key="mystical-veil"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          className="fixed inset-0 z-50 lg:hidden"
          variants={VEIL_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
          ref={menuRef}
        >

          {/*Superficie de cristal adaptada al tema*/}
          <div
            className="absolute inset-0 mobile-menu-glass bg-[#F4EDE2]/95 dark:bg-[#0B0914]/98"
            onClick={onClose}
          />

          {/*Orbe de profundidad central */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(109,40,217,0.12) 0%, rgba(139,92,246,0.06) 40%, transparent 70%)',
              filter: 'blur(60px)',
            }}
            aria-hidden="true"
          />

          <div
            className="absolute -top-24 -right-24 w-80 h-80 pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(99,102,241,0.10) 0%, transparent 65%)',
              filter: 'blur(50px)',
            }}
            aria-hidden="true"
          />

          <div
            className="absolute top-0 left-1/4 right-1/4 h-px pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(196,181,253,0.20) 30%, rgba(226,217,254,0.35) 50%, rgba(196,181,253,0.20) 70%, transparent)',
            }}
            aria-hidden="true"
          />
          <div
            className="relative z-10 h-full flex flex-col items-center justify-center gap-2"
            onClick={e => e.stopPropagation()}
          >

            {/* Ornamento superior */}
            <motion.div
              variants={NAV_ITEM_VARIANTS}
              className="mb-6 text-center"
            >
              <span
                className="font-mono-hud text-[9px] tracking-[0.35em] uppercase text-stone-500 dark:text-indigo-300/30"
                aria-hidden="true"
              >
                ◊ · · · ◊
              </span>
            </motion.div>

            {/* Lista de Senderos */}
            <motion.nav
              variants={NAV_LIST_VARIANTS}
              initial="hidden"
              animate="visible"
              exit="exit"
              aria-label="Menú de navegación principal"
              className="flex flex-col items-center gap-1"
            >
              {allItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <motion.button
                    key={item.id}
                    variants={typeof window !== 'undefined' && window.innerWidth < 768 ? {} : NAV_ITEM_VARIANTS}
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className="group relative flex items-center gap-3 py-3 px-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0914] rounded-xl"
                  >
                    {/* Estrella lateral: aparece cuando el item es activo */}
                    <span
                      className={[
                        'text-amber-700 dark:text-fuchsia-300/70 text-xs',
                        'transition-all duration-500',
                        isActive
                          ? 'opacity-100 translate-x-0'
                          : 'opacity-0 -translate-x-2',
                      ].join(' ')}
                      aria-hidden="true"
                    >
                      ◊
                    </span>

                    <span
                      className={[
                        'font-serif-display text-4xl font-semibold tracking-[0.12em]',
                        'transition-all duration-500',
                        isActive
                          ? 'text-stone-950 dark:text-white'
                          : 'text-stone-700 group-hover:text-stone-950 dark:text-indigo-200/90 dark:group-hover:text-indigo-100/90',
                      ].join(' ')}
                    >
                      {item.label}
                    </span>

                    {/* Estrella lateral derecha: en hover del item inactivo */}
                    <span
                      className={[
                        'text-stone-500 dark:text-indigo-300/40 text-xs',
                        'transition-all duration-500',
                        !isActive
                          ? 'opacity-0 translate-x-2 group-hover:opacity-60 group-hover:translate-x-0'
                          : 'opacity-0',
                      ].join(' ')}
                      aria-hidden="true"
                    >
                      ·
                    </span>
                  </motion.button>
                );
              })}
            </motion.nav>

            {/* Ornamento inferior */}
            <motion.div
              variants={NAV_ITEM_VARIANTS}
              className="mt-8 text-center space-y-1"
            >
              <div
                className="w-px h-12 bg-gradient-to-b from-amber-800/30 dark:from-indigo-400/20 to-transparent mx-auto"
                aria-hidden="true"
              />
              <span
                className="block font-mono-hud text-[8px] tracking-[0.30em] uppercase text-stone-500 dark:text-indigo-300/20"
                aria-hidden="true"
              >
                Misticismo Digital
              </span>
            </motion.div>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SocialIcon({ href, children, title, hoverColor, hoverBorder, hoverShadow, onClick }) {
  return (
    <a
      href={href}
      onClick={onClick}
      target={onClick ? undefined : "_blank"}
      rel={onClick ? undefined : "noopener noreferrer"}
      title={title}
      aria-label={title}
      className={[
        'relative border border-transparent p-1.5 cursor-pointer rounded-md',
        'text-stone-700 hover:text-stone-950 dark:text-indigo-200/70',
        'transition-[color,border-color,box-shadow,transform] duration-300',
        'hover:scale-110 flex items-center justify-center',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0914]',
        hoverColor, hoverBorder, hoverShadow,
      ].join(' ')}
    >
      {children}
    </a>
  );
}

function navBtnClass(isActive) {
  return [
    'relative pb-4 rounded-sm flex flex-col items-center justify-center',
    'font-sans-body text-[11px] font-medium tracking-[0.20em] uppercase',
    'transition-all duration-500',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0B0914]',
    isActive
      ? "text-stone-900 dark:text-white after:content-[''] after:block after:w-1 after:h-1 after:bg-amber-600 dark:after:bg-amber-200 after:rounded-full after:mx-auto after:mt-1 after:shadow-[0_0_5px_rgba(251,191,36,0.8)]"
      : 'text-stone-700 hover:text-stone-950 dark:text-indigo-200/70 dark:hover:text-white',
  ].join(' ');
}

export default function Navbar({ activeTab, setActiveTab, session, onContactClick }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [smokeTransition, setSmokeTransition] = useState(null);
  const clearTimerRef = useRef(null);
  const vtRef = useRef(null);
  const { isDark, setTheme, toggleTheme } = useTheme();

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      vtRef.current?.skipTransition?.();
      document.documentElement.classList.remove('theme-switching');
    };
  }, []);

  const handleThemeToggle = useCallback((e) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      toggleTheme();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(rect.left + rect.width / 2);
    const y = Math.round(rect.top + rect.height / 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw < 768 || window.matchMedia?.('(pointer: coarse)').matches;
    const radius = Math.ceil(Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)));
    const targetTheme = isDark ? 'light' : 'dark';

    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    vtRef.current?.skipTransition?.();

    const root = document.documentElement;
    root.style.setProperty('--vt-x', `${x}px`);
    root.style.setProperty('--vt-y', `${y}px`);
    root.style.setProperty('--vt-r', `${radius}px`);

    const supportsVT = typeof document.startViewTransition === 'function';

    if (supportsVT) {
      root.classList.add('theme-switching');
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          setTheme(targetTheme);
          // En mobile evitamos capturar una 2da capa fullscreen gigante para que arranque sin demora
          if (!isMobile) {
            setSmokeTransition({
              id: Date.now(),
              x,
              y,
              radius,
              targetTheme,
              useViewTransition: true,
            });
          }
        });
      });

      vtRef.current = transition;
      transition.ready
        .then(() => {
          if (vtRef.current === transition) {
            setSmokeTransition(null);
            root.classList.remove('theme-switching');
          }
        })
        .catch(() => {
          root.classList.remove('theme-switching');
        });
      transition.finished.finally(() => {
        if (vtRef.current === transition) {
          vtRef.current = null;
          setSmokeTransition(null);
        }
        root.classList.remove('theme-switching');
      });
      return;
    }

    // Fallback sin View Transitions: cambio inmediato + aro translúcido liviano
    root.classList.add('theme-switching');
    setTheme(targetTheme);
    requestAnimationFrame(() => root.classList.remove('theme-switching'));

    setSmokeTransition({
      id: Date.now(),
      x,
      y,
      radius,
      targetTheme,
      useViewTransition: false,
    });
    clearTimerRef.current = setTimeout(() => {
      setSmokeTransition(null);
    }, isMobile ? 460 : 640);
  }, [isDark, setTheme, toggleTheme]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && isMobileMenuOpen) setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileMenuOpen]);

  const navItems = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'experiencia', label: 'Experiencia' },
    { id: 'educacion', label: 'Educación' },
    { id: 'proyectos', label: 'Proyectos' },
  ];

  const closeMobile = () => setIsMobileMenuOpen(false);

  return (
    <>
      <header
        className={[
          'w-full px-6 md:px-10 relative z-40',
          'border-b border-[var(--nav-border)]',
          'transition-[padding,box-shadow,border-color,backdrop-filter,background-color] duration-500 ease-out',
          'nav-glass-blur',
          scrolled ? 'py-2 scrolled' : 'py-4',
        ].join(' ')}
        style={{
          background: scrolled ? 'var(--nav-scrolled-bg)' : 'transparent',
          boxShadow: scrolled
            ? '0 2px 24px rgba(99,102,241,0.10)'
            : 'none',
        }}
      >
        <div className="w-full flex justify-between items-center max-w-6xl mx-auto">

          <div className="flex items-center gap-5">
            <SocialIcon
              href="https://github.com/Dancay5071"
              title="GitHub"
              hoverColor="hover:text-grimoire-ink dark:hover:text-violet-300"
              hoverBorder="hover:border-grimoire-bronze/60 dark:hover:border-violet-400/30"
              hoverShadow="hover:shadow-[0_0_10px_rgba(156,122,68,0.22)] dark:hover:shadow-[0_0_10px_rgba(139,92,246,0.25)]"
            >
              <svg aria-hidden="true" className="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
            </SocialIcon>

            <SocialIcon
              href="https://www.linkedin.com/in/daniela-cabrera5071/"
              title="LinkedIn"
              hoverColor="hover:text-grimoire-ink dark:hover:text-indigo-300"
              hoverBorder="hover:border-grimoire-bronze/60 dark:hover:border-indigo-400/30"
              hoverShadow="hover:shadow-[0_0_10px_rgba(156,122,68,0.22)] dark:hover:shadow-[0_0_10px_rgba(99,102,241,0.30)]"
            >
              <svg aria-hidden="true" className="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </SocialIcon>

            <SocialIcon
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (onContactClick) onContactClick();
              }}
              title="Email"
              hoverColor="hover:text-fuchsia-300"
              hoverBorder="hover:border-fuchsia-400/30"
              hoverShadow="hover:shadow-[0_0_10px_rgba(217,70,239,0.30)]"
            >
              <svg aria-hidden="true" className="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </SocialIcon>
          </div>

          <nav className="hidden lg:flex items-center gap-8" aria-label="Navegación principal">
            {navItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={navBtnClass(isActive)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </button>
              );
            })}

            {session && (
              <button
                onClick={() => setActiveTab('admin')}
                className={navBtnClass(activeTab === 'admin')}
                aria-current={activeTab === 'admin' ? 'page' : undefined}
              >
                Admin
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <MagneticButton strength={0.2}>
              <button
                type="button"
                onClick={handleThemeToggle}
                aria-label={isDark ? 'Cambiar a Manuscrito Solar (modo claro)' : 'Cambiar a Noche Cósmica (modo oscuro)'}
                title={isDark ? 'Modo Claro · Manuscrito Solar' : 'Modo Oscuro · Noche Cósmica'}
                className={[
                  'w-8 h-8 rounded-full flex items-center justify-center cursor-pointer touch-manipulation',
                  'border transition-all duration-300',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400',
                  isDark
                    ? 'border-amber-200/20 text-amber-200/80 hover:text-amber-100 hover:border-amber-200/45 hover:shadow-[0_0_12px_rgba(212,180,131,0.28)]'
                    : 'border-amber-800/25 text-amber-800 hover:text-amber-950 hover:border-amber-800/50 bg-amber-900/5',
                ].join(' ')}
              >
                {isDark ? (
                  <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                  </svg>
                )}
              </button>
            </MagneticButton>

            <MagneticButton strength={0.2}>
              <button
                onClick={() => setActiveTab('admin')}
                aria-label={session ? 'Panel de administración' : 'Iniciar sesión'}
                className={[
                  'group flex items-center gap-2 cursor-pointer',
                  'font-mono-hud text-[11px] tracking-[0.20em] uppercase',
                  'px-2 py-1',
                  'transition-all duration-400 ease-out',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0914]',
                  activeTab === 'admin'
                    ? 'text-amber-800 dark:text-amber-200 dark:drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                    : 'text-stone-700 hover:text-stone-950 dark:text-indigo-200/70 dark:hover:text-white dark:hover:drop-shadow-[0_0_8px_rgba(165,180,252,0.4)]',
                ].join(' ')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" className="transition-transform duration-400 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span className="hidden sm:inline">
                  {session ? 'Admin' : 'Login'}
                </span>
              </button>
            </MagneticButton>

            <SealButton
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(prev => !prev)}
            />
          </div>
        </div>
      </header>

      <MysticalMobileMenu
        isOpen={isMobileMenuOpen}
        onClose={closeMobile}
        navItems={navItems}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        session={session}
      />

      <ThemeSmokeTransition transition={smokeTransition} />
    </>
  );
}
