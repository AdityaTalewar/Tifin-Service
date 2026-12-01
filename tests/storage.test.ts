import { describe, expect, it } from 'vitest';
import {
  DEFAULT_THEME_SETTINGS,
  SETTINGS_STORAGE_KEY,
  clearThemeSettings,
  loadThemeSettings,
  saveThemeSettings,
} from '../src/utils/storage';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('storage persistence with error handling', () => {
  it('returns default light theme when storage has no saved entry', () => {
    const storage = createMemoryStorage();
    const result = loadThemeSettings(storage);
    expect(result.ok).toBe(true);
    expect(result.data.theme).toBe(DEFAULT_THEME_SETTINGS.theme);
    expect(result.data.reducedMotion).toBe(false);
  });

  it('persists and reloads dark theme and reducedMotion preferences', () => {
    const storage = createMemoryStorage();
    const saved = saveThemeSettings({ theme: 'dark', reducedMotion: true }, storage);
    expect(saved.ok).toBe(true);
    expect(saved.data.theme).toBe('dark');

    const loaded = loadThemeSettings(storage);
    expect(loaded.ok).toBe(true);
    expect(loaded.data.theme).toBe('dark');
    expect(loaded.data.reducedMotion).toBe(true);
  });

  it('recovers safely with VALIDATION_ERROR on invalid theme payload', () => {
    const storage = createMemoryStorage({
      [SETTINGS_STORAGE_KEY]: JSON.stringify({ theme: 'neon-purple', reducedMotion: false }),
    });
    const result = loadThemeSettings(storage);
    expect(result.ok).toBe(false);
    expect(result.errorCode).toBe('VALIDATION_ERROR');
    expect(result.data.theme).toBe('light');
  });

  it('recovers safely with SERIALIZATION_ERROR on malformed JSON', () => {
    const storage = createMemoryStorage({
      [SETTINGS_STORAGE_KEY]: '{broken-json',
    });
    const result = loadThemeSettings(storage);
    expect(result.ok).toBe(false);
    expect(result.errorCode).toBe('SERIALIZATION_ERROR');
    expect(result.data.theme).toBe('light');
  });

  it('surfaces QUOTA_EXCEEDED when storage.setItem throws QuotaExceededError', () => {
    const throwingStorage: Storage = {
      ...createMemoryStorage(),
      setItem() {
        const err = new Error('Storage quota exceeded');
        err.name = 'QuotaExceededError';
        throw err;
      },
    };
    const result = saveThemeSettings({ theme: 'dark', reducedMotion: false }, throwingStorage);
    expect(result.ok).toBe(false);
    expect(result.errorCode).toBe('QUOTA_EXCEEDED');
    expect(result.data.theme).toBe('dark');
  });

  it('clears saved preferences cleanly', () => {
    const storage = createMemoryStorage();
    saveThemeSettings({ theme: 'dark', reducedMotion: true }, storage);
    const cleared = clearThemeSettings(storage);
    expect(cleared.ok).toBe(true);
    expect(loadThemeSettings(storage).data.theme).toBe('light');
  });
});
