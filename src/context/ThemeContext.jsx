import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

export const BRAND_PALETTE = Object.freeze({
  base: '#1D1D1D',
  surface: '#2B2B2B',
  text: '#FFFFFF',
  accent: '#25D162',
  // User Theme Specs:
  light: {
    base: '#F4F4F2',    // 60%
    surface: '#1A1A1A', // 30%
    accent: '#7CFF4F'   // 10%
  },
  dark: {
    base: '#1A1A1A',    // 60%
    surface: '#F4F4F2', // 30%
    accent: '#7CFF4F'   // 10%
  }
});

export const ThemeContext = createContext({
  theme: 'dark',
  setTheme: () => {},
  toggleTheme: () => {},
  resolvedTheme: 'dark',
  isDark: true
});

const THEME_STORAGE_KEY = 'theme';
const ALT_THEME_STORAGE_KEY = 'resumeflow_theme';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) || localStorage.getItem(ALT_THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light' || saved === 'system') {
      return saved;
    }
  } catch {
    // fallback if localStorage is disabled
  }
  return 'dark';
}

function getSystemTheme() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);
  const [systemPreference, setSystemPreference] = useState(getSystemTheme);

  // Listen to system prefers-color-scheme changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      setSystemPreference(e.matches ? 'dark' : 'light');
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  const resolvedTheme = useMemo(() => {
    if (theme === 'system') return systemPreference;
    return theme;
  }, [theme, systemPreference]);

  const isDark = resolvedTheme === 'dark';

  // Apply class and native color-scheme on document.documentElement
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const resolved = resolvedTheme === 'light' ? 'light' : 'dark';
    if (resolved === 'dark') {
      root.classList.remove('light');
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    if (root.style) {
      root.style.colorScheme = resolved;
    }
  }, [resolvedTheme]);

  const setTheme = useCallback((newTheme) => {
    if (newTheme !== 'dark' && newTheme !== 'light' && newTheme !== 'system') return;
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, newTheme);
        localStorage.setItem(ALT_THEME_STORAGE_KEY, newTheme);
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  const contextValue = useMemo(() => ({
    theme,
    setTheme,
    toggleTheme,
    resolvedTheme,
    isDark
  }), [theme, setTheme, toggleTheme, resolvedTheme, isDark]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export default ThemeContext;
