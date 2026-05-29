/**
 * authStore — Decoded JWT claims from auth-service RS256 token.
 *
 * Populated after successful login or session restoration (AuthProvider).
 * Cleared on logout.
 *
 * The access token is held in-memory only — never in localStorage or cookies.
 * The refresh token is an HTTP-only cookie managed by auth-service.
 *
 * Usage:
 *   const { userId, activeTenantId, activeRole } = useAuthStore()
 *   const isAdmin = useAuthStore(state => state.isCompanyAdmin)
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import type { JwtPayload } from '@payezy/contracts';

import { decodeJwtPayload } from '../../../lib/auth/token';
import { useDashboardViewStore } from './dashboardViewStore';

export interface AuthState {
  // In-memory access token — never persisted
  accessToken: string | null;

  // Decoded JWT claims — null when not logged in
  userId: string | null;
  activeTenantId: string | null;
  activeBranchId: string | null;
  activeRole: { module: string; role: string } | null;
  tenants: Array<{ id: string; name: string }>;
  branches: Array<{ id: string; name: string; isPrimary: boolean; accessType: string }>;
  moduleRoles: Record<string, string>;
  isCompanyAdmin: boolean;

  // From GET /auth/me (not in JWT)
  email: string | null;

  // Actions
  setFromToken: (accessToken: string) => void;
  setEmail: (email: string) => void;
  clearUser: () => void;
}

const INITIAL_STATE = {
  accessToken: null,
  userId: null,
  activeTenantId: null,
  activeBranchId: null,
  activeRole: null,
  tenants: [],
  branches: [],
  moduleRoles: {},
  isCompanyAdmin: false,
  email: null,
};

export const useAuthStore = create<AuthState>()(
  devtools(
    (set, get) => ({
      ...INITIAL_STATE,

      setFromToken: (accessToken: string) => {
        const payload: JwtPayload = decodeJwtPayload(accessToken);
        // PE-303: reset the dashboard "Viewing as" picker when tenant or branch
        // changes so a colleague UUID from the previous context doesn't leak
        // into the next dashboard request → backend would 404 it as not a
        // branch member.
        const prev = get();
        if (
          prev.activeTenantId !== payload.activeTenantId ||
          prev.activeBranchId !== payload.activeBranchId
        ) {
          useDashboardViewStore.getState().reset();
        }
        set(
          {
            accessToken,
            userId: payload.sub,
            activeTenantId: payload.activeTenantId,
            activeBranchId: payload.activeBranchId,
            activeRole: payload.activeRole,
            tenants: payload.tenants,
            branches: payload.branches,
            moduleRoles: payload.moduleRoles,
            isCompanyAdmin: payload.isCompanyAdmin,
          },
          false,
          'auth/setFromToken',
        );
      },

      setEmail: (email: string) => set({ email }, false, 'auth/setEmail'),

      clearUser: () => set(INITIAL_STATE, false, 'auth/clearUser'),
    }),
    { name: 'authStore' },
  ),
);
