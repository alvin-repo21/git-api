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
 * Fail-closed contract: the `has_session` indicator cookie that the
 * middleware gates on can outlive the real refresh token (e.g. the
 * refresh token expired or was revoked server-side while the indicator
 * lingered). When that happens the middleware waves the request through
 * but /auth/refresh fails. Rather than rendering a hollow, data-less
 * shell (every API call 401s → "0" everywhere), we clear the stale
 * indicator and redirect protected routes to /login. Public/auth routes
 * (login, careers, …) render normally so there's no redirect loop.
 *
 * Wrap the entire app tree with this provider (in providers.tsx).
 */

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { useAuthStore } from '../../features/recruit/stores/authStore';
import * as authApi from './auth-api';
import { decodeJwtPayload, isTokenExpired } from './token';

const REFRESH_BUFFER_SECONDS = 120; // refresh 2 minutes before expiry

// Routes that must render without an authenticated session. Mirrors the
// public-route allowlist in middleware.ts — keep the two in sync.
const PUBLIC_PATH_PREFIXES = [
  '/login',
  '/forgot-password',
  '/reset-password',
  '/careers',
  '/accept-invite',
];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/** Delete the non-HttpOnly session indicator so the middleware gate agrees
 * with reality. Mirrors useLogout's cookie clear. */
function clearSessionIndicator(): void {
  document.cookie = 'has_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;';
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isRestoring, setIsRestoring] = React.useState(true);
  const refreshTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const accessToken = useAuthStore((s) => s.accessToken);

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
        // Refresh failed — session expired. Clear auth state; the redirect
        // gate effect below bounces protected routes to /login.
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
        // No valid refresh token — clear any stale auth state so the redirect
        // gate effect below can act on a protected route.
        if (!cancelled) useAuthStore.getState().clearUser();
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

  // Redirect gate. Once the initial restore has settled, any unauthenticated
  // state on a protected route — whether from a failed restore or a later
  // failed proactive refresh — clears the stale indicator and bounces to
  // /login rather than leaving the user on a data-less shell.
  React.useEffect(() => {
    if (isRestoring || accessToken || isPublicPath(pathname)) return;
    clearSessionIndicator();
    router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
  }, [isRestoring, accessToken, pathname, router]);

  if (isRestoring) {
    // Show nothing while restoring session — prevents flash of login page
    return null;
  }

  // Unauthenticated on a protected route: the redirect gate above is firing.
  // Render nothing so the hollow shell never flashes before navigation.
  if (!accessToken && !isPublicPath(pathname)) {
    return null;
  }

  return <>{children}</>;
}

export { isTokenExpired, REFRESH_BUFFER_SECONDS };
