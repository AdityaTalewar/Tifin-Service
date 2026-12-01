import type { ThemeMode } from '../types/tiffin';

export const SETTINGS_STORAGE_KEY = 'gharana_tiffin_settings_v1';

export interface PersistedThemeSettings {
  theme: ThemeMode;
  reducedMotion: boolean;
  updatedAt: string;
}

export type StorageErrorCode =
  | 'STORAGE_UNAVAILABLE'
  | 'QUOTA_EXCEEDED'
  | 'SERIALIZATION_ERROR'
  | 'VALIDATION_ERROR';

export interface StorageOperationResult<T> {
  ok: boolean;
  data: T;
  errorCode?: StorageErrorCode;
  errorMessage?: string;
}

export const DEFAULT_THEME_SETTINGS: PersistedThemeSettings = {
  theme: 'light',
  reducedMotion: false,
  updatedAt: '',
};

function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

function getSafeStorage(storageOverride?: Storage): Storage | null {
  if (storageOverride) {
    return storageOverride;
  }
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Loads and validates theme and accessibility settings from localStorage with graceful fallback.
 */
export function loadThemeSettings(
  storageOverride?: Storage
): StorageOperationResult<PersistedThemeSettings> {
  const storage = getSafeStorage(storageOverride);
  if (!storage) {
    return {
      ok: false,
      data: { ...DEFAULT_THEME_SETTINGS },
      errorCode: 'STORAGE_UNAVAILABLE',
      errorMessage: 'Browser storage is unavailable in this environment. Using default Light theme.',
    };
  }

  try {
    const raw = storage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { ok: true, data: { ...DEFAULT_THEME_SETTINGS } };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedThemeSettings>;
    if (!parsed || typeof parsed !== 'object' || !isValidThemeMode(parsed.theme)) {
      return {
        ok: false,
        data: { ...DEFAULT_THEME_SETTINGS },
        errorCode: 'VALIDATION_ERROR',
        errorMessage: 'Saved theme preferences were invalid and reset to defaults.',
      };
    }

    return {
      ok: true,
      data: {
        theme: parsed.theme,
        reducedMotion: typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : false,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      },
    };
  } catch (error) {
    return {
      ok: false,
      data: { ...DEFAULT_THEME_SETTINGS },
      errorCode: 'SERIALIZATION_ERROR',
      errorMessage:
        error instanceof Error
          ? `Could not read saved preferences: ${error.message}`
          : 'Could not read saved preferences.',
    };
  }
}

/**
 * Persists theme and reduced-motion preferences to localStorage with quota and access error handling.
 */
export function saveThemeSettings(
  settings: Pick<PersistedThemeSettings, 'theme' | 'reducedMotion'>,
  storageOverride?: Storage
): StorageOperationResult<PersistedThemeSettings> {
  if (!isValidThemeMode(settings.theme)) {
    return {
      ok: false,
      data: { ...DEFAULT_THEME_SETTINGS },
      errorCode: 'VALIDATION_ERROR',
      errorMessage: 'Invalid theme mode specified.',
    };
  }

  const payload: PersistedThemeSettings = {
    theme: settings.theme,
    reducedMotion: Boolean(settings.reducedMotion),
    updatedAt: new Date().toISOString(),
  };

  const storage = getSafeStorage(storageOverride);
  if (!storage) {
    return {
      ok: false,
      data: payload,
      errorCode: 'STORAGE_UNAVAILABLE',
      errorMessage: 'Unable to persist theme because browser storage is disabled.',
    };
  }

  try {
    storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, data: payload };
  } catch (error) {
    const isQuota =
      error instanceof Error &&
      (error.name === 'QuotaExceededError' || error.message.toLowerCase().includes('quota'));
    return {
      ok: false,
      data: payload,
      errorCode: isQuota ? 'QUOTA_EXCEEDED' : 'STORAGE_UNAVAILABLE',
      errorMessage: isQuota
        ? 'Browser storage quota exceeded. Theme will apply for this session only.'
        : 'Could not save theme preferences to browser storage.',
    };
  }
}

/**
 * Clears persisted theme settings safely.
 */
export function clearThemeSettings(storageOverride?: Storage): StorageOperationResult<null> {
  const storage = getSafeStorage(storageOverride);
  if (!storage) {
    return {
      ok: false,
      data: null,
      errorCode: 'STORAGE_UNAVAILABLE',
      errorMessage: 'Browser storage is unavailable.',
    };
  }
  try {
    storage.removeItem(SETTINGS_STORAGE_KEY);
    return { ok: true, data: null };
  } catch {
    return {
      ok: false,
      data: null,
      errorCode: 'STORAGE_UNAVAILABLE',
      errorMessage: 'Failed to clear saved theme preferences.',
    };
  }
}
