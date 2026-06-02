'use client';

/**
 * useLogout — handles the full logout flow:
 * 1. Calls POST /auth/logout on the API (revokes refresh token)
 * 2. Clears authStore (in-memory access token + all claims)
 * 3. Redirects to /login
 */

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import { useAuthStore } from '../stores/authStore';
import { useDashboardViewStore } from '../stores/dashboardViewStore';
import * as authApi from '../../../lib/auth/auth-api';
import { clearSessionIndicator } from '../../../lib/auth/session';

export function useLogout() {
  const router = useRouter();

  const logout = useCallback(async () => {
    const token = useAuthStore.getState().accessToken;

    // Best-effort API call — even if it fails, clear local state
    if (token) {
      try {
        await authApi.logout(token);
      } catch {
        // Ignore — server session may already be expired
      }
    }

    useAuthStore.getState().clearUser();
    // PE-303: reset viewer picker so a manager doesn't leak `viewing_user_id`
    // from the previous session across logout / next login.
    useDashboardViewStore.getState().reset();

    // Delete has_session cookie client-side so middleware blocks protected routes
    // even on client-side navigations before the API Set-Cookie header propagates,
    // and even if the /auth/logout call above failed (parent-domain aware).
    clearSessionIndicator();

    router.push('/login');
  }, [router]);

  return logout;
}
