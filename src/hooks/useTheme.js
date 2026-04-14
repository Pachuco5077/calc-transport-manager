import { useEffect, useState } from 'react';

const THEME_KEY = 'theme';
const DEFAULT_THEME = 'dark';
let currentTheme = DEFAULT_THEME;
const listeners = new Set();

const canUseDOM = () => typeof window !== 'undefined' && typeof document !== 'undefined';

const getStoredTheme = () => {
  if (!canUseDOM()) return DEFAULT_THEME;

  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
};

const applyTheme = (theme) => {
  if (!canUseDOM()) return;

  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
};

const setGlobalTheme = (theme) => {
  if (theme !== 'dark' && theme !== 'light') return;
  currentTheme = theme;
  applyTheme(theme);
  listeners.forEach((listener) => listener(currentTheme));
};

if (canUseDOM()) {
  currentTheme = getStoredTheme();
  applyTheme(currentTheme);
}

export const useTheme = () => {
  const [theme, setTheme] = useState(currentTheme);

  useEffect(() => {
    const listener = (nextTheme) => setTheme(nextTheme);
    listeners.add(listener);
    setTheme(currentTheme);

    return () => {
      listeners.delete(listener);
    };
  }, []);

  const toggleTheme = () => {
    setGlobalTheme(theme === 'light' ? 'dark' : 'light');
  };

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
    setTheme: setGlobalTheme,
  };
};
