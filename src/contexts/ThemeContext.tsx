import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ThemeMode } from '../types/tiffin';
import {
  clearThemeSettings,
  loadThemeSettings,
  saveThemeSettings,
} from '../utils/storage';

interface ThemeContextValue {
  theme: ThemeMode;
  reducedMotion: boolean;
  systemPrefersReducedMotion: boolean;
  effectiveReducedMotion: boolean;
  storageError: string | null;
  liveAnnouncement: string;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  setReducedMotion: (next: boolean) => void;
  resetPreferences: () => void;
  clearStorageError: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [initialResult] = useState(() => loadThemeSettings());
  const [theme, setThemeState] = useState<ThemeMode>(initialResult.data.theme);
  const [reducedMotion, setReducedMotionState] = useState<boolean>(
    initialResult.data.reducedMotion
  );
  const [storageError, setStorageError] = useState<string | null>(
    initialResult.ok ? null : initialResult.errorMessage ?? null
  );
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const [systemPrefersReducedMotion, setSystemPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (event: MediaQueryListEvent) => {
      setSystemPrefersReducedMotion(event.matches);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const persist = useCallback((nextTheme: ThemeMode, nextReduced: boolean) => {
    const result = saveThemeSettings({ theme: nextTheme, reducedMotion: nextReduced });
    if (!result.ok) {
      setStorageError(result.errorMessage ?? 'Unable to persist theme preferences.');
    } else {
      setStorageError(null);
    }
  }, []);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);
      persist(next, reducedMotion);
      setLiveAnnouncement(
        `Active theme changed to ${next === 'dark' ? 'Dark Mode' : 'Light Mode'}.`
      );
    },
    [persist, reducedMotion]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [setTheme, theme]);

  const setReducedMotion = useCallback(
    (next: boolean) => {
      setReducedMotionState(next);
      persist(theme, next);
      setLiveAnnouncement(
        next ? 'Reduced motion enabled.' : 'Standard scroll and transition animations enabled.'
      );
    },
    [persist, theme]
  );

  const resetPreferences = useCallback(() => {
    clearThemeSettings();
    setThemeState('light');
    setReducedMotionState(false);
    setStorageError(null);
    setLiveAnnouncement('Theme and motion preferences reset to Light Mode defaults.');
  }, []);

  const clearStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        reducedMotion,
        systemPrefersReducedMotion,
        effectiveReducedMotion: reducedMotion || systemPrefersReducedMotion,
        storageError,
        liveAnnouncement,
        setTheme,
        toggleTheme,
        setReducedMotion,
        resetPreferences,
        clearStorageError,
      }}
    >
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
