'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createDepartment, type DepartmentPayload } from '../api/settings/departments';
import { useAuthStore } from '../stores/authStore';

export function useCreateDepartment() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: (payload: DepartmentPayload) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return createDepartment(tenantId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-departments', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['ref-departments', tenantId] });
    },
  });
}
