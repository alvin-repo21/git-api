'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { InviteTeamMember } from '@payezy/contracts';

import { inviteTeamMember } from '../api/team-members';
import { useAuthStore } from '../stores/authStore';

export function useInviteTeamMember() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: (body: InviteTeamMember) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return inviteTeamMember(tenantId, body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members', tenantId] });
    },
  });
}
