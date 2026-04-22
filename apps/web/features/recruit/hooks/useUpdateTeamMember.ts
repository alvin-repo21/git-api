'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { UpdateTeamMember } from '@payezy/contracts';

import { updateTeamMember } from '../api/team-members';
import { useAuthStore } from '../stores/authStore';

export function useUpdateTeamMember() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateTeamMember }) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return updateTeamMember(tenantId, id, body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members', tenantId] });
    },
  });
}
