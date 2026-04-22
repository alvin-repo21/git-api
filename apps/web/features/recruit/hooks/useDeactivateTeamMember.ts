'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deactivateTeamMember } from '../api/team-members';
import { useAuthStore } from '../stores/authStore';

export function useDeactivateTeamMember() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: (id: string) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return deactivateTeamMember(tenantId, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members', tenantId] });
    },
  });
}
