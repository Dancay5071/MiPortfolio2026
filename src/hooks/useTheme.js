import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'portfolio-theme';

const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'dark';

  // El script del <head> en index.html ya resolvió el tema antes del primer pintado:
  // se toma de ahí para que React arranque exactamente igual y no haya parpadeo.
  const fromDom = document.documentElement.getAttribute('data-theme');
  if (fromDom === 'light' || fromDom === 'dark') return fromDom;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignorar si localStorage está bloqueado (ej. Simple Browser / iframe)
  }
  return 'dark';
};

/**
 * Hook para alternar entre Modo Oscuro (Noche Cósmica) y Modo Claro (Manuscrito Solar).
 * Sincroniza `data-theme`, la clase `.dark` de Tailwind y `<meta name="theme-color">`.
 */
export function useTheme() {
  const [theme, setThemeState] = useState(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B0914' : '#F4EDE2');
    }
  }, [theme]);

  // Solo se guarda cuando la persona elige un tema a mano. Mientras no elija,
  // el sitio sigue la preferencia del sistema operativo en cada visita.
  const setTheme = useCallback((next) => {
    setThemeState((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      try {
        window.localStorage.setItem(STORAGE_KEY, value);
      } catch {
        // Ignorar si localStorage no está disponible
      }
      return value;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  return {
    theme,
    isDark: theme === 'dark',
    isLight: theme === 'light',
    setTheme,
    toggleTheme,
  };
}
