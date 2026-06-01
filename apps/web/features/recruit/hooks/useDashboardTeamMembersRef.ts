'use client';

/**
 * PE-303: hook for the "Viewing as" picker member list.
 *
 * Returns a slim list of active branch members (id, fullName, email, role).
 * Only enabled when the current user has the DASHBOARD_VIEW_TEAM permission
 * (admin + manager roles). All other roles never trigger the request.
 *
 * 5-minute staleTime — the member list changes infrequently.
 */

import { useQuery } from '@tanstack/react-query';
import type { TeamMemberRefResponse } from '@payezy/contracts';

import { useAuthStore } from '../stores/authStore';
import { useAbility } from './useAbility';
import { fetchDashboardTeamMembersRef } from '../api/dashboard';

export function useDashboardTeamMembersRef() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  // PE-303 follow-up: single source of truth for ability resolution.
  const ability = useAbility();
  const canViewTeam = ability.can('view_team', 'Dashboard');

  return useQuery<TeamMemberRefResponse[]>({
    queryKey: ['dashboard-team-members-ref', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchDashboardTeamMembersRef(tenantId);
    },
    enabled: !!tenantId && canViewTeam,
    staleTime: 5 * 60_000,
  });
}
