import React, { createContext, useCallback, useContext, useState } from 'react';
import type { OrderRecord, ThemeMode, UserPreferences, UserPublic } from '../types/tiffin';
import { ApiRequestError, apiFetch } from '../utils/api';
import { useTheme } from './ThemeContext';

interface AuthContextValue {
  user: UserPublic | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isSubmitting: boolean;
  authError: string | null;
  orders: OrderRecord[];
  ordersLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  syncPreferencesToServer: (partial: Partial<Pick<UserPreferences, 'theme' | 'reducedMotion' | 'spicePreference' | 'dietaryNotes'>>) => Promise<void>;
  refreshOrders: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Token kept strictly in React memory (never persisted in localStorage/sessionStorage)
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserPublic | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const { theme, reducedMotion, setTheme, setReducedMotion } = useTheme();

  const loadOrdersWithToken = useCallback(async (token: string) => {
    setOrdersLoading(true);
    try {
      const data = await apiFetch<{ orders: OrderRecord[] }>('/api/orders', { token });
      setOrders(data.orders);
    } catch {
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setIsSubmitting(true);
      setAuthError(null);
      try {
        const res = await apiFetch<{ user: UserPublic; accessToken: string }>('/api/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        setAccessToken(res.accessToken);
        setUser(res.user);
        if (res.user.preferences) {
          setTheme(res.user.preferences.theme);
          setReducedMotion(res.user.preferences.reducedMotion);
        }
        await loadOrdersWithToken(res.accessToken);
        return true;
      } catch (error) {
        setAuthError(
          error instanceof ApiRequestError
            ? error.message
            : 'Unable to sign in right now. Please try again.'
        );
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadOrdersWithToken, setReducedMotion, setTheme]
  );

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<boolean> => {
      setIsSubmitting(true);
      setAuthError(null);
      try {
        const res = await apiFetch<{ user: UserPublic; accessToken: string }>(
          '/api/auth/register',
          {
            method: 'POST',
            body: { name, email, password, theme, reducedMotion },
          }
        );
        setAccessToken(res.accessToken);
        setUser(res.user);
        setOrders([]);
        return true;
      } catch (error) {
        setAuthError(
          error instanceof ApiRequestError
            ? error.message
            : 'Unable to create account right now. Please try again.'
        );
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [reducedMotion, theme]
  );

  const logout = useCallback(async () => {
    if (accessToken) {
      try {
        await apiFetch('/api/auth/logout', { method: 'POST', token: accessToken });
      } catch {
        // Clear local memory session regardless of network failure
      }
    }
    setAccessToken(null);
    setUser(null);
    setOrders([]);
    setAuthError(null);
  }, [accessToken]);

  const syncPreferencesToServer = useCallback(
    async (
      partial: Partial<
        Pick<UserPreferences, 'theme' | 'reducedMotion' | 'spicePreference' | 'dietaryNotes'>
      >
    ) => {
      if (!accessToken) return;
      try {
        const res = await apiFetch<{ preferences: UserPreferences }>('/api/preferences', {
          method: 'PUT',
          token: accessToken,
          body: partial,
        });
        setUser((prev) => (prev ? { ...prev, preferences: res.preferences } : prev));
      } catch {
        // Non-blocking sync; local theme remains active
      }
    },
    [accessToken]
  );

  const refreshOrders = useCallback(async () => {
    if (!accessToken) return;
    await loadOrdersWithToken(accessToken);
  }, [accessToken, loadOrdersWithToken]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  // Helper so CartContext can also add a newly placed order immediately
  const value: AuthContextValue = {
    user,
    accessToken,
    isAuthenticated: Boolean(user && accessToken),
    isSubmitting,
    authError,
    orders,
    ordersLoading,
    login,
    register,
    logout,
    syncPreferencesToServer,
    refreshOrders,
    clearAuthError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

export type { ThemeMode };
