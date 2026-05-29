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

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { buildAbility } from '../lib/ability';
import { fetchDashboardTeamMembersRef } from '../api/dashboard';
import type { TeamMemberRefResponse } from '@payezy/contracts';

export function useDashboardTeamMembersRef() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const activeRole = useAuthStore((s) => s.activeRole);
  const isCompanyAdmin = useAuthStore((s) => s.isCompanyAdmin);

  // PE-303 review: memoize ability so the CASL builder doesn't reconstruct
  // every render. Matches the pattern in Navbar.tsx + PersonalGreeting.tsx.
  const canViewTeam = useMemo(
    () => buildAbility({ activeRole, isCompanyAdmin }).can('view_team', 'Dashboard'),
    [activeRole, isCompanyAdmin],
  );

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
