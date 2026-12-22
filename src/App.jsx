import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from './supabaseClient';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ExperienciaList from './components/ExperienciaList';
import EducacionList from './components/EducacionList';
import ProjectList from './components/ProjectList';
import Toast from './components/Toast';
import MysticalBackground from './components/MysticalBackground';
import LoaderGlobal from './components/LoaderGlobal';
import MouseGlowLayout from './components/MouseGlowLayout';
import MysticalCursor from './components/MysticalCursor';
import { DEMO_EMAIL } from './hooks/useDemoGuard';
import { getProfile, recordVisit, getVisitStats } from './services/api';

const AdminPanel = lazy(() => import('./components/AdminPanel'));
const ContactModal = lazy(() => import('./components/ContactModal'));
const CvRequestModal = lazy(() => import('./components/CvRequestModal'));

const GLOW_VARIANTS = {
  proyectos: [
    { cls: 'ambient-orb ambient-orb--violet-main', style: { top: '-80px', left: '20%' } },
    { cls: 'ambient-orb ambient-orb--fuchsia', style: { bottom: '-60px', right: '15%' } },
    { cls: 'ambient-orb ambient-orb--violet-soft', style: { top: '40%', left: '-60px' } },
  ],
  educacion: [
    { cls: 'ambient-orb ambient-orb--violet-main', style: { top: '-60px', right: '25%' } },
    { cls: 'ambient-orb ambient-orb--cyan', style: { bottom: '-80px', left: '20%' } },
  ],
  experiencia: [
    { cls: 'ambient-orb ambient-orb--violet-soft', style: { top: '-50px', left: '35%' } },
    { cls: 'ambient-orb ambient-orb--fuchsia-soft', style: { bottom: '-70px', right: '20%' } },
  ],
  inicio: [
    { cls: 'ambient-orb ambient-orb--violet-main', style: { top: '-100px', left: '15%' } },
    { cls: 'ambient-orb ambient-orb--fuchsia', style: { bottom: '-80px', right: '10%' } },
  ],
  admin: [
    { cls: 'ambient-orb ambient-orb--violet-soft', style: { top: '-60px', left: '30%' } },
  ],
};

function AmbientGlow({ variant = 'proyectos' }) {
  const orbs = GLOW_VARIANTS[variant] ?? GLOW_VARIANTS.proyectos;
  return (
    <>
      {orbs.map((orb, i) => (
        <div
          key={i}
          className={`${orb.cls} hidden md:block`}
          style={orb.style}
          aria-hidden="true"
        />
      ))}
    </>
  );
}

function SectionHeading({ children }) {
  return (
    <div className="mb-8 text-center">
      <h2 className="font-serif-display text-2xl md:text-3xl font-semibold text-grimoire-ink dark:text-glow dark:text-white tracking-widest">
        {children}
      </h2>
      <div className="mt-3 flex items-center justify-center gap-3" aria-hidden="true">
        <span className="h-px w-16 bg-gradient-to-r from-transparent to-grimoire-bronze/60 dark:to-grimoire-gold/50" />
        <span className="text-xs text-grimoire-bronze-dark dark:text-grimoire-gold">✧</span>
        <span className="h-px w-16 bg-gradient-to-l from-transparent to-grimoire-bronze/60 dark:to-grimoire-gold/50" />
      </div>
    </div>
  );
}

function TabPanel({ children, maxWidth = 'max-w-4xl', className = '', glow = null, padding = 'p-6 md:p-10' }) {
  return (
    <div
      className={[
        'relative overflow-hidden w-full mx-auto',
        'rounded-2xl',
        padding,
        maxWidth,
        className,
      ].join(' ')}
    >
      {glow && <AmbientGlow variant={glow} />}

      <div className="relative z-10 w-full">
        {children}
      </div>
    </div>
  );
}



const PUBLIC_SECTIONS = ['inicio', 'experiencia', 'educacion', 'proyectos'];

const SECTIONS = [...PUBLIC_SECTIONS, 'admin'];

const SECTION_TITLES = {
  inicio: 'Daniela Cabrera | Portfolio',
  experiencia: 'Experiencia Laboral | Daniela Cabrera',
  educacion: 'Educación y Títulos | Daniela Cabrera',
  proyectos: 'Proyectos | Daniela Cabrera',
  admin: 'Administración | Daniela Cabrera',
};

const getTabFromLocation = () => {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase().trim();
  if (SECTIONS.includes(hash)) return hash;
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (SECTIONS.includes(path)) return path;
  return 'inicio';
};
const swipeVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 40 : -40,
    opacity: 0,
    scale: 0.98,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction) => ({
    x: direction < 0 ? 40 : -40,
    opacity: 0,
    scale: 0.98,
  }),
};

function App() {
  const [activeTab, setActiveTab] = useState(getTabFromLocation);
  const [direction, setDirection] = useState(0);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isCvModalOpen, setIsCvModalOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [fakeSession, setFakeSession] = useState(null);
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasSwiped, setHasSwiped] = useState(false);

  const toastTimerRef = useRef(null);
  const effectiveSession = session || fakeSession;

  const [profile, setProfile] = useState({
    name: 'Daniela Cabrera',
    title: 'Técnica en programación & Desarrolladora de software',
    url_foto: '',
    cv_url: '',
    has_cv: false,
  });

  const addToast = useCallback((message, type = 'info') => {

    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4000);
  }, []);

  useEffect(() => {
    document.title = SECTION_TITLES[activeTab] || SECTION_TITLES.inicio;
  }, [activeTab]);

  useEffect(() => {
    const syncFromUrl = () => {
      const targetTab = getTabFromLocation();
      if (targetTab !== activeTab) {
        const newIndex = SECTIONS.indexOf(targetTab);
        const currentIndex = SECTIONS.indexOf(activeTab);
        setDirection(newIndex > currentIndex ? 1 : -1);
        setActiveTab(targetTab);
      }
    };
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [activeTab]);

  const handleTabChange = useCallback((newTab) => {
    if (newTab === activeTab) return;
    const currentIndex = SECTIONS.indexOf(activeTab);
    const newIndex = SECTIONS.indexOf(newTab);

    setDirection(newIndex > currentIndex ? 1 : -1);
    setActiveTab(newTab);
    const nextUrl = newTab === 'inicio'
      ? `${window.location.pathname}${window.location.search}`
      : `#${newTab}`;
    window.history.pushState({ tab: newTab }, '', nextUrl);
  }, [activeTab]);

  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    if (activeTab === 'admin') return;

    const distance = touchStart - touchEnd;
    const currentIndex = PUBLIC_SECTIONS.indexOf(activeTab);
    if (currentIndex === -1) return;

    if (distance > minSwipeDistance && currentIndex < PUBLIC_SECTIONS.length - 1) {
      setHasSwiped(true);
      const newTab = PUBLIC_SECTIONS[currentIndex + 1];
      setDirection(1);
      setActiveTab(newTab);
      window.history.replaceState(null, null, `#${newTab}`);
    } else if (distance < -minSwipeDistance && currentIndex > 0) {
      setHasSwiped(true);
      const newTab = PUBLIC_SECTIONS[currentIndex - 1];
      setDirection(-1);
      setActiveTab(newTab);
      window.history.replaceState(null, null, `#${newTab}`);
    }
  };


  const [totalVisits, setTotalVisits] = useState(null);

  useEffect(() => {
    supabase.auth.getSession()
      .then(({ data: { session } = {} }) => {
        setSession(session);
      })
      .catch((err) => {
        console.warn('[Supabase] Error al recuperar sesión:', err);
      });

    const { data: { subscription } = {} } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      subscription?.unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const STORAGE_KEY = 'portfolio_visited_v2';

    const isLocalhost = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
    const isAutomated =
      Boolean(navigator.webdriver) ||
      /bot|crawler|spider|headless|puppeteer|playwright|lighthouse/i.test(navigator.userAgent || '');

    (async () => {
      try {
        // Solo registra visitas reales en producción (excluye localhost, agentes y bots)
        if (!isLocalhost && !isAutomated) {
          let alreadyVisited = true;
          try {
            alreadyVisited = Boolean(localStorage.getItem(STORAGE_KEY));
            if (!alreadyVisited) {
              await recordVisit();
              localStorage.setItem(STORAGE_KEY, 'true');
            }
          } catch {
            // Si localStorage está bloqueado (ej. Simple Browser / iframe), no duplicar visitas
          }
        }

        // Consulta siempre el total para mostrarlo en el footer
        const stats = await getVisitStats();
        if (stats !== null) {
          setTotalVisits(stats);
        }
      } catch (err) {
        console.error("Error al gestionar visitas:", err);
      }
    })();
  }, []);


  useEffect(() => {
    let active = true;

    // Nunca bloquear la pantalla inicial más de 1.2 s si el backend está dormido o lento
    const maxLoaderTimer = setTimeout(() => {
      if (active) setIsLoading(false);
    }, 1200);

    async function fetchProfile() {
      try {
        const data = await getProfile();
        if (active && data) {
          setProfile({
            name: data.name || data.nombre || 'Daniela Cabrera',
            title: data.title || data.titulo || 'Técnica en Programación & Desarrolladora de Software',
            url_foto: data.url_foto || '',
            cv_url: data.cv_url || '',
            has_cv: data.has_cv !== undefined ? Boolean(data.has_cv) : Boolean(data.cv_url),
          });
        }
      } catch (err) {
        console.error("Error cargando perfil desde el backend:", err);
      } finally {
        clearTimeout(maxLoaderTimer);
        if (active) setIsLoading(false);
      }
    }
    fetchProfile();

    return () => {
      active = false;
      clearTimeout(maxLoaderTimer);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);


  const handleGuestAccess = () => {
    setFakeSession({ user: { email: DEMO_EMAIL, id: 'demo-guest-local' } });
    setActiveTab('admin');
    addToast('[ Invitado ]', 'demo');
  };

  const handleDemoLogout = () => {
    setFakeSession(null);
    setActiveTab('inicio');
    addToast('Modo Demo cerrado.', 'info');
  };

  return (
    <>
      <AnimatePresence>
        {isLoading && <LoaderGlobal key="global-loader" />}
      </AnimatePresence>
      <MouseGlowLayout className={`w-full ${activeTab === 'inicio' ? 'h-screen max-h-screen md:overflow-hidden' : 'min-h-screen'}`}>
      <Suspense fallback={null}>
        {isContactOpen && <ContactModal isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />}
        {isCvModalOpen && <CvRequestModal isOpen={isCvModalOpen} onClose={() => setIsCvModalOpen(false)} />}
      </Suspense>
      <MysticalCursor />
      <div className={`relative w-full flex flex-col font-sans bg-transparent text-[var(--color-dark)] ${activeTab === 'inicio' ? 'h-screen max-h-screen md:overflow-hidden' : 'min-h-screen overflow-x-hidden'}`}>

        <MysticalBackground />
        <div className={`relative z-10 w-full max-w-6xl mx-auto px-2 md:px-8 flex flex-col bg-transparent ${activeTab === 'inicio' ? 'h-full justify-between' : 'min-h-screen'}`}>

          <Navbar
            activeTab={activeTab}
            setActiveTab={handleTabChange}
            session={effectiveSession}
            onContactClick={() => setIsContactOpen(true)}
          />

          <main className={`flex-1 flex flex-col items-center justify-center w-full ${activeTab === 'inicio' ? 'py-1 md:py-2 my-auto' : 'pt-4 md:pt-6 pb-10'}`}>
            <div className="w-full">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={activeTab}
                  custom={direction}
                  variants={typeof window !== 'undefined' && window.innerWidth < 768 ? {} : swipeVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="w-full"
                >
                  <div
                    className="w-full touch-pan-y"
                    onTouchStart={onTouchStart}
                    onTouchMove={onTouchMove}
                    onTouchEnd={onTouchEnd}
                  >
                    {activeTab === 'inicio' && (
                      <TabPanel key="inicio" maxWidth="max-w-6xl" padding="py-2 md:py-4 px-3 md:px-6" glow="inicio">
                        <Hero
                          profile={profile}
                          onContactClick={() => setIsContactOpen(true)}
                          onCvClick={() => setIsCvModalOpen(true)}
                        />
                      </TabPanel>
                    )}

                    {activeTab === 'experiencia' && (
                      <TabPanel key="experiencia" glow="experiencia">
                        <SectionHeading>Experiencia Laboral</SectionHeading>
                        <ExperienciaList isAdmin={false} />
                      </TabPanel>
                    )}

                    {activeTab === 'educacion' && (
                      <TabPanel key="educacion" maxWidth="max-w-6xl" glow="educacion">
                        <SectionHeading>Educación y Títulos</SectionHeading>
                        <EducacionList isAdmin={false} />
                      </TabPanel>
                    )}

                    {activeTab === 'proyectos' && (
                      <TabPanel key="proyectos" maxWidth="max-w-5xl" glow="proyectos">
                        <SectionHeading>Mis Proyectos</SectionHeading>
                        <ProjectList isAdmin={false} />
                      </TabPanel>
                    )}

                    {activeTab === 'admin' && (
                      <TabPanel key="admin" glow="admin">
                        <Suspense
                          fallback={
                            <div className="py-24 flex flex-col items-center justify-center gap-4">
                              <div className="w-8 h-8 rounded-full border-2 border-indigo-400/20 border-t-indigo-400 animate-spin" />
                              <span className="font-mono-hud text-[10px] tracking-[0.25em] text-indigo-300/50 uppercase">
                                Cargando Panel Administrativo...
                              </span>
                            </div>
                          }
                        >
                          <AdminPanel
                            session={effectiveSession}
                            addToast={addToast}
                            onGuestLogin={handleGuestAccess}
                            onDemoLogout={handleDemoLogout}
                          />
                        </Suspense>
                      </TabPanel>
                    )}

                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </main>

          <AnimatePresence>
            {!hasSwiped && activeTab === 'inicio' && (
              <motion.div
                className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 md:hidden pointer-events-none"
                exit={{ opacity: 0, transition: { duration: 1 } }}
              >
                <motion.div
                  className="flex items-center gap-2 text-[10px] tracking-widest uppercase text-indigo-200/50"
                  animate={{ x: [0, -10, 0], opacity: [0.3, 0.8, 0.3] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                >
                  <span>Deslizar</span>
                  <span className="text-[8px] drop-shadow-[0_0_8px_rgba(251,191,36,0.4)] text-amber-200/90">◊</span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <footer
            className={`mt-auto px-6 md:px-10 border-t border-[var(--nav-border)] glass-panel-blur transition-colors duration-300 ${activeTab === 'inicio' ? 'py-2.5 md:py-3.5' : 'py-5'}`}
            style={{ background: 'var(--nav-scrolled-bg)' }}
            role="contentinfo"
          >
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

              <div className="flex items-center gap-3 text-stone-700 dark:text-indigo-300 text-xs tracking-widest">

                {totalVisits !== null && (
                  <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-amber-800/20 bg-amber-900/10 text-stone-800 dark:border-indigo-500/25 dark:bg-indigo-950/40 text-[11px] dark:text-indigo-100/85 font-mono-hud dark:shadow-[0_0_10px_rgba(99,102,241,0.15)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                    <span>{totalVisits.toLocaleString('es-AR')} visitas</span>
                  </div>
                )}
              </div>


              <p className="text-xs tracking-wider text-stone-700 dark:text-indigo-200/70 text-center">
                © {new Date().getFullYear()}&nbsp;
                <span className="text-stone-900 dark:text-indigo-100/90 font-medium">Daniela Cabrera</span>
              </p>

              <div className="flex items-center gap-3" aria-label="Stack tecnológico">
                {['React', 'Supabase', 'Vite'].map((tech, i) => (
                  <span key={tech} className="flex items-center gap-3 text-[11px] text-stone-700 dark:text-indigo-200/70 tracking-[0.18em] uppercase">
                    {tech}
                    {i < 2 && <span className="text-stone-400 dark:text-indigo-300/50" aria-hidden="true">·</span>}
                  </span>
                ))}
              </div>

            </div>
          </footer>
        </div>

        {toast && (
          <div className="mystic-toast-container" role="status" aria-live="polite" aria-atomic="true">
            <Toast message={toast.message} type={toast.type} />
          </div>
        )}
      </div>
    </MouseGlowLayout>
    </>
  );
}

export default App;
