'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { RecruitAccessLevel } from '@payezy/contracts';

import { updateRolePermissions } from '../api/role-permissions';
import { useAuthStore } from '../stores/authStore';

export function useUpdateRolePermissions() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: ({ role, permissions }: { role: RecruitAccessLevel; permissions: string[] }) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return updateRolePermissions(tenantId, role, { permissions });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['role-permissions', tenantId] });
    },
  });
}
