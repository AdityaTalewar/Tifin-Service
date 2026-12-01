import { useEffect, useRef } from 'react';
import { Moon, RotateCcw, Sun, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsDrawer({ isOpen, onClose }: SettingsDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const {
    theme,
    reducedMotion,
    systemPrefersReducedMotion,
    storageError,
    setTheme,
    setReducedMotion,
    resetPreferences,
    clearStorageError,
  } = useTheme();
  const { isAuthenticated, syncPreferencesToServer } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectTheme = (nextTheme: 'light' | 'dark') => {
    setTheme(nextTheme);
    if (isAuthenticated) {
      void syncPreferencesToServer({ theme: nextTheme });
    }
  };

  const handleToggleMotion = () => {
    const next = !reducedMotion;
    setReducedMotion(next);
    if (isAuthenticated) {
      void syncPreferencesToServer({ reducedMotion: next });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-dialog-title"
        className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#E4E1DA] bg-[#FAF9F6] p-6 text-[#181715] shadow-xl dark:border-[#2A2F2C] dark:bg-[#0F1110] dark:text-[#F4F3EE]"
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#E4E1DA] pb-4 dark:border-[#2A2F2C]">
            <h2 id="settings-dialog-title" className="font-display text-2xl font-semibold">
              Display & Accessibility Settings
            </h2>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close settings menu"
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E4E1DA] text-[#181715] hover:bg-[#F2F0EC] dark:border-[#2A2F2C] dark:text-[#F4F3EE] dark:hover:bg-[#171A18]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Clear Active Theme Indicator */}
          <div
            aria-live="polite"
            className="mt-6 rounded-xl border border-[#E4E1DA] bg-white p-4 dark:border-[#2A2F2C] dark:bg-[#171A18]"
          >
            <p className="text-xs font-medium text-[#54504A] dark:text-[#B5B9B4]">
              Current Active Theme
            </p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {theme === 'dark' ? (
                  <Moon className="h-5 w-5 text-[#6EE7B7]" aria-hidden="true" />
                ) : (
                  <Sun className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
                )}
                <span className="text-base font-semibold">
                  {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </span>
              </div>
              <span className="text-xs text-[#54504A] dark:text-[#B5B9B4]">
                Saved in browser storage
              </span>
            </div>
          </div>

          {/* Light / Dark Mode Switch */}
          <fieldset className="mt-6">
            <legend className="text-sm font-semibold">Color Theme</legend>
            <p className="mt-1 text-xs text-[#54504A] dark:text-[#B5B9B4]">
              All surfaces maintain WCAG 2.1 AA contrast across sessions.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Theme selection">
              <button
                type="button"
                role="radio"
                aria-checked={theme === 'light'}
                onClick={() => handleSelectTheme('light')}
                className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
                  theme === 'light'
                    ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white dark:border-[#6EE7B7] dark:bg-[#2A6F5A]'
                    : 'border-[#D4D0C7] bg-white text-[#181715] hover:bg-[#F2F0EC] dark:border-[#2A2F2C] dark:bg-[#171A18] dark:text-[#F4F3EE] dark:hover:bg-[#1F2320]'
                }`}
              >
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Light Mode</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={theme === 'dark'}
                onClick={() => handleSelectTheme('dark')}
                className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white dark:border-[#6EE7B7] dark:bg-[#2A6F5A]'
                    : 'border-[#D4D0C7] bg-white text-[#181715] hover:bg-[#F2F0EC] dark:border-[#2A2F2C] dark:bg-[#171A18] dark:text-[#F4F3EE] dark:hover:bg-[#1F2320]'
                }`}
              >
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Dark Mode</span>
              </button>
            </div>
          </fieldset>

          {/* Motion Preference Toggle */}
          <div className="mt-8 border-t border-[#E4E1DA] pt-6 dark:border-[#2A2F2C]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p id="motion-toggle-label" className="text-sm font-semibold">
                  Reduce Scroll & Transition Motion
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#54504A] dark:text-[#B5B9B4]">
                  Disables GSAP parallax and stagger reveal movement for steady visual reading.
                  {systemPrefersReducedMotion
                    ? ' (Your OS reduced-motion setting is currently active.)'
                    : ''}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                aria-labelledby="motion-toggle-label"
                onClick={handleToggleMotion}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                  reducedMotion
                    ? 'border-[#1B4D3E] bg-[#1B4D3E] dark:border-[#6EE7B7] dark:bg-[#2A6F5A]'
                    : 'border-[#D4D0C7] bg-[#E4E1DA] dark:border-[#2A2F2C] dark:bg-[#1F2320]'
                }`}
              >
                <span className="sr-only">Toggle reduced motion</span>
                <span
                  aria-hidden="true"
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    reducedMotion ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {storageError && (
            <div
              role="alert"
              className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <p className="font-semibold">Storage notice</p>
              <p className="mt-1">{storageError}</p>
              <button
                type="button"
                onClick={clearStorageError}
                className="mt-2 underline hover:no-underline"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>

        <div className="mt-8 border-t border-[#E4E1DA] pt-5 dark:border-[#2A2F2C]">
          <button
            type="button"
            onClick={() => {
              resetPreferences();
              if (isAuthenticated) {
                void syncPreferencesToServer({ theme: 'light', reducedMotion: false });
              }
            }}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#D4D0C7] bg-white px-4 py-2.5 text-xs font-semibold text-[#181715] hover:bg-[#F2F0EC] dark:border-[#2A2F2C] dark:bg-[#171A18] dark:text-[#F4F3EE] dark:hover:bg-[#1F2320]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Preferences to Defaults</span>
          </button>
        </div>
      </div>
    </div>
  );
}
