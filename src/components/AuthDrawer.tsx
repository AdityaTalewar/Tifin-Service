import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, LogOut, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import type { SpiceLevel } from '../types/tiffin';

interface AuthDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthDrawer({ isOpen, onClose }: AuthDrawerProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [spicePreference, setSpicePreference] = useState<SpiceLevel>('Medium');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [prefSavedMsg, setPrefSavedMsg] = useState<string | null>(null);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const {
    user,
    isAuthenticated,
    isSubmitting,
    authError,
    orders,
    ordersLoading,
    login,
    register,
    logout,
    syncPreferencesToServer,
    clearAuthError,
  } = useAuth();
  const { theme, reducedMotion } = useTheme();

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (user?.preferences) {
      setSpicePreference(user.preferences.spicePreference);
      setDietaryNotes(user.preferences.dietaryNotes);
    }
  }, [user]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok =
      mode === 'login'
        ? await login(email, password)
        : await register(name, email, password);
    if (ok) {
      setPassword('');
    }
  };

  const handleSaveDietaryPrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    await syncPreferencesToServer({
      theme,
      reducedMotion,
      spicePreference,
      dietaryNotes,
    });
    setPrefSavedMsg('Dietary preferences saved to your profile.');
    window.setTimeout(() => setPrefSavedMsg(null), 2500);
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
        aria-labelledby="auth-dialog-title"
        className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[#E4E1DA] bg-[#FAF9F6] p-6 text-[#181715] shadow-xl dark:border-[#2A2F2C] dark:bg-[#0F1110] dark:text-[#F4F3EE]"
      >
        <div className="flex items-center justify-between border-b border-[#E4E1DA] pb-4 dark:border-[#2A2F2C]">
          <h2 id="auth-dialog-title" className="font-display text-2xl font-semibold">
            {isAuthenticated ? 'Subscriber Account' : 'Sign In or Register'}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close account menu"
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E4E1DA] text-[#181715] hover:bg-[#F2F0EC] dark:border-[#2A2F2C] dark:text-[#F4F3EE] dark:hover:bg-[#171A18]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {!isAuthenticated ? (
          <div className="mt-6">
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#E4E1DA] bg-[#F2F0EC] p-1 dark:border-[#2A2F2C] dark:bg-[#171A18]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  clearAuthError();
                }}
                className={`min-h-10 cursor-pointer rounded-md text-xs font-semibold transition-colors ${
                  mode === 'login'
                    ? 'bg-white text-[#181715] shadow-sm dark:bg-[#2A6F5A] dark:text-white'
                    : 'text-[#54504A] hover:text-[#181715] dark:text-[#B5B9B4] dark:hover:text-[#F4F3EE]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  clearAuthError();
                }}
                className={`min-h-10 cursor-pointer rounded-md text-xs font-semibold transition-colors ${
                  mode === 'register'
                    ? 'bg-white text-[#181715] shadow-sm dark:bg-[#2A6F5A] dark:text-white'
                    : 'text-[#54504A] hover:text-[#181715] dark:text-[#B5B9B4] dark:hover:text-[#F4F3EE]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-white px-3.5 text-sm text-[#181715] focus:border-[#1B4D3E] focus:outline-none dark:border-[#2A2F2C] dark:bg-[#171A18] dark:text-[#F4F3EE] dark:focus:border-[#6EE7B7]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-white px-3.5 text-sm text-[#181715] focus:border-[#1B4D3E] focus:outline-none dark:border-[#2A2F2C] dark:bg-[#171A18] dark:text-[#F4F3EE] dark:focus:border-[#6EE7B7]"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8+ characters with a letter & number"
                    className="min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-white pl-3.5 pr-11 text-sm text-[#181715] focus:border-[#1B4D3E] focus:outline-none dark:border-[#2A2F2C] dark:bg-[#171A18] dark:text-[#F4F3EE] dark:focus:border-[#6EE7B7]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#54504A] hover:text-[#181715] dark:text-[#B5B9B4] dark:hover:text-[#F4F3EE]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-11 w-full cursor-pointer rounded-lg bg-[#1B4D3E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143B2F] disabled:opacity-60 dark:bg-[#2A6F5A] dark:hover:bg-[#235D4B]"
              >
                {isSubmitting
                  ? 'Verifying...'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Subscriber Account'}
              </button>
            </form>

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#E4E1DA] bg-white p-4 text-xs text-[#54504A] dark:border-[#2A2F2C] dark:bg-[#171A18] dark:text-[#B5B9B4]">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4D3E] dark:text-[#6EE7B7]"
                aria-hidden="true"
              />
              <p>
                Passwords are salted and hashed with scrypt on the server. Session tokens stay strictly in memory and are never written to browser storage.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="rounded-xl border border-[#E4E1DA] bg-white p-4 dark:border-[#2A2F2C] dark:bg-[#171A18]">
              <p className="text-xs text-[#54504A] dark:text-[#B5B9B4]">Signed in as</p>
              <p className="mt-1 font-display text-lg font-semibold">{user?.name}</p>
              <p className="text-xs text-[#54504A] dark:text-[#B5B9B4]">{user?.email}</p>

              <button
                type="button"
                onClick={logout}
                className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#D4D0C7] px-3.5 py-2 text-xs font-semibold hover:bg-[#F2F0EC] dark:border-[#2A2F2C] dark:hover:bg-[#1F2320]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>

            <form
              onSubmit={handleSaveDietaryPrefs}
              className="space-y-4 rounded-xl border border-[#E4E1DA] bg-white p-4 dark:border-[#2A2F2C] dark:bg-[#171A18]"
            >
              <h3 className="text-sm font-semibold">Tiffin Kitchen Preferences</h3>
              <div>
                <label htmlFor="pref-spice" className="block text-xs font-medium text-[#54504A] dark:text-[#B5B9B4]">
                  Default Spice Level
                </label>
                <select
                  id="pref-spice"
                  value={spicePreference}
                  onChange={(e) => setSpicePreference(e.target.value as SpiceLevel)}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-[#FAF9F6] px-3 text-sm text-[#181715] dark:border-[#2A2F2C] dark:bg-[#0F1110] dark:text-[#F4F3EE]"
                >
                  <option value="Mild">Mild</option>
                  <option value="Medium">Medium</option>
                  <option value="Rich Spice">Rich Spice</option>
                </select>
              </div>

              <div>
                <label htmlFor="pref-notes" className="block text-xs font-medium text-[#54504A] dark:text-[#B5B9B4]">
                  Allergy or Delivery Notes
                </label>
                <textarea
                  id="pref-notes"
                  rows={2}
                  maxLength={240}
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                  placeholder="No peanuts, leave dabba with building desk..."
                  className="mt-1.5 w-full rounded-lg border border-[#D4D0C7] bg-[#FAF9F6] p-3 text-sm text-[#181715] dark:border-[#2A2F2C] dark:bg-[#0F1110] dark:text-[#F4F3EE]"
                />
              </div>

              {prefSavedMsg && (
                <p role="status" className="text-xs font-medium text-[#1B4D3E] dark:text-[#6EE7B7]">
                  {prefSavedMsg}
                </p>
              )}

              <button
                type="submit"
                className="min-h-10 w-full cursor-pointer rounded-lg bg-[#1B4D3E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143B2F] dark:bg-[#2A6F5A] dark:hover:bg-[#235D4B]"
              >
                Save Kitchen Preferences
              </button>
            </form>

            <div>
              <h3 className="text-sm font-semibold">Recent Orders</h3>
              {ordersLoading ? (
                <p className="mt-2 text-xs text-[#54504A] dark:text-[#B5B9B4]">Loading orders...</p>
              ) : orders.length === 0 ? (
                <p className="mt-2 text-xs text-[#54504A] dark:text-[#B5B9B4]">
                  No tiffin orders placed on this account yet.
                </p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {orders.map((order) => (
                    <li
                      key={order.id}
                      className="rounded-xl border border-[#E4E1DA] bg-white p-3.5 text-xs dark:border-[#2A2F2C] dark:bg-[#171A18]"
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span className="font-mono">{order.orderNumber}</span>
                        <span className="font-mono tabular-nums">${order.totalUsd.toFixed(2)}</span>
                      </div>
                      <p className="mt-1 text-[#54504A] dark:text-[#B5B9B4]">
                        {order.status} · {order.deliverySlot}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
