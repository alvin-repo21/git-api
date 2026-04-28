'use client';

import { useMutation } from '@tanstack/react-query';

import * as authApi from '../../../lib/auth/auth-api';
import { apiClient } from '../api/client';
import { useAuthStore } from '../stores/authStore';

interface AcceptInviteInput {
  email: string;
  password: string;
  tenantId: string;
  branchId: string;
  invitationToken: string;
}

/**
 * Orchestrates the four-step invitation acceptance flow:
 *
 *   1. POST /auth/register           { email, password, tenantId, branchId } → { userId }
 *   2. POST /auth/login              { email, password }                    → { accessToken, ... }
 *   3. POST /recruit/team-members/accept-invite { invitationToken }
 *      Marks the team_members row ACTIVE and creates the
 *      core.user_module_roles + core.user_branch_assignments entries.
 *   4. POST /auth/refresh
 *      Re-issues the JWT so it picks up branches[] / moduleRoles{} / activeRole
 *      created in step 3. Without this, the JWT from step 2 has empty arrays and
 *      the dashboard renders as if the user has no role until a manual reload.
 */
export function useAcceptInvite() {
  const setFromToken = useAuthStore((s) => s.setFromToken);

  return useMutation({
    mutationFn: async (input: AcceptInviteInput) => {
      // Step 1 — register
      await authApi.register({
        email: input.email,
        password: input.password,
        tenantId: input.tenantId,
        branchId: input.branchId,
      });

      // Step 2 — login (we don't use the /register response's userId; the fresh
      // JWT from login is what we need to authenticate the accept-invite call).
      const loginResult = await authApi.login(input.email, input.password);
      if (!('accessToken' in loginResult)) {
        // MFA or tenant-picker response shapes should never trigger here for a
        // freshly-registered user, but narrow defensively.
        throw new Error('Unexpected login response — MFA or tenant picker required');
      }

      setFromToken(loginResult.accessToken);
      if (process.env.NODE_ENV === 'development') {
        document.cookie = 'has_session=1; path=/';
      }

      // Step 3 — accept invite (requires the JWT we just stored)
      await apiClient<{ id: string; status: string }>(
        '/recruit/team-members/accept-invite',
        {
          method: 'POST',
          body: { invitationToken: input.invitationToken },
          tenantId: input.tenantId,
        },
      );

      // Step 4 — refresh JWT so it includes the freshly-created branches +
      // moduleRoles + activeRole. The login JWT from step 2 was minted before
      // those rows existed, so its arrays are empty.
      const refreshed = await authApi.refresh();
      setFromToken(refreshed.accessToken);
    },
  });
}
