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

export function applyThemeToDom(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.classList.toggle('dark', theme === 'dark');

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#0B0914' : '#EDE3D2');
  }
}

/**
 * Hook para alternar entre Modo Oscuro (Noche Cósmica) y Modo Claro (Manuscrito Solar).
 * Sincroniza `data-theme`, la clase `.dark` de Tailwind y `<meta name="theme-color">`.
 */
export function useTheme() {
  const [theme, setThemeState] = useState(getInitialTheme);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  // Aplica al DOM de forma sincrónica además de actualizar React para que
  // View Transitions capture el nuevo tema en el mismo frame sin parpadeos.
  const setTheme = useCallback((next) => {
    setThemeState((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      applyThemeToDom(value);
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
