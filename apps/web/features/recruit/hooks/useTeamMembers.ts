'use client';

import { useQuery } from '@tanstack/react-query';

import { fetchTeamMembersList, type TeamMembersListParams } from '../api/team-members';
import { useAuthStore } from '../stores/authStore';

export function useTeamMembers(params: TeamMembersListParams = {}) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['team-members', tenantId, params],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchTeamMembersList(tenantId, params);
    },
    enabled: !!tenantId,
  });
}
