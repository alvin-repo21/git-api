'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { resendTeamMemberInvite } from '../api/team-members';
import { useAuthStore } from '../stores/authStore';

export function useResendTeamMemberInvite() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: (id: string) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return resendTeamMemberInvite(tenantId, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members', tenantId] });
    },
  });
}
