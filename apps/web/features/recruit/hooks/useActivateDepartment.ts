'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { activateDepartment } from '../api/settings/departments';
import { useAuthStore } from '../stores/authStore';

export function useActivateDepartment() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: (id: string) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return activateDepartment(tenantId, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-departments', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['ref-departments', tenantId] });
    },
  });
}
