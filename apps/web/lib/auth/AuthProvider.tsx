'use client';

/**
 * AuthProvider — session restoration and proactive token refresh.
 *
 * On mount: calls POST /auth/refresh to restore a session from the
 * HTTP-only refresh cookie. If successful, decodes the JWT and
 * populates authStore.
 *
 * Sets up a timer to proactively refresh the token ~2 minutes before
 * the 15-minute TTL expires.
 *
 * Wrap the entire app tree with this provider (in providers.tsx).
 */

import * as React from 'react';

import { useAuthStore } from '../../features/recruit/stores/authStore';
import * as authApi from './auth-api';
import { decodeJwtPayload, isTokenExpired } from './token';

const REFRESH_BUFFER_SECONDS = 120; // refresh 2 minutes before expiry

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isRestoring, setIsRestoring] = React.useState(true);
  const refreshTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleRefresh = React.useCallback((expiresIn: number) => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }

    // Refresh 2 minutes before expiry, minimum 10 seconds from now
    const delayMs = Math.max((expiresIn - REFRESH_BUFFER_SECONDS) * 1000, 10_000);

    refreshTimerRef.current = setTimeout(async () => {
      try {
        const result = await authApi.refresh();
        useAuthStore.getState().setFromToken(result.accessToken);
        scheduleRefresh(result.expiresIn);
      } catch {
        // Refresh failed — session expired, clear auth state
        useAuthStore.getState().clearUser();
      }
    }, delayMs);
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const result = await authApi.refresh();
        if (cancelled) return;
        useAuthStore.getState().setFromToken(result.accessToken);
        scheduleRefresh(result.expiresIn);
      } catch {
        // No valid refresh token — user is not logged in
      } finally {
        if (!cancelled) {
          setIsRestoring(false);
        }
      }
    }

    void restoreSession();

    return () => {
      cancelled = true;
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
      }
    };
  }, [scheduleRefresh]);

  if (isRestoring) {
    // Show nothing while restoring session — prevents flash of login page
    return null;
  }

  return <>{children}</>;
}

export { isTokenExpired, REFRESH_BUFFER_SECONDS };
