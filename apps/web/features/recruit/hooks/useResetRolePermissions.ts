'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { resetRolePermissions } from '../api/role-permissions';
import { useAuthStore } from '../stores/authStore';

export function useResetRolePermissions() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return resetRolePermissions(tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['role-permissions', tenantId] });
    },
  });
}
