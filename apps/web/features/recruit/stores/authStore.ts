/**
 * authStore — Decoded Cognito JWT claims
 *
 * Populated after successful login. Cleared on logout.
 * Source of truth for: current user identity, tenant, and role.
 *
 * This is UI state (what the current user sees) — NOT auth session management.
 * Amplify manages the actual session/tokens. This store holds the decoded payload.
 *
 * Usage:
 *   const { userId, tenantId, role } = useAuthStore()
 *   const isAdmin = useAuthStore(state => state.role === 'ADMIN')
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import type { UserRole } from '../types';

interface AuthState {
  // Decoded JWT claims — null when not logged in
  userId: string | null;
  tenantId: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  role: UserRole | null;

  // Actions
  setUser: (claims: {
    userId: string;
    tenantId: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
  }) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set) => ({
      userId: null,
      tenantId: null,
      email: null,
      firstName: null,
      lastName: null,
      role: null,

      setUser: (claims) => set(claims, false, 'auth/setUser'),
      clearUser: () =>
        set(
          {
            userId: null,
            tenantId: null,
            email: null,
            firstName: null,
            lastName: null,
            role: null,
          },
          false,
          'auth/clearUser',
        ),
    }),
    { name: 'authStore' },
  ),
);
