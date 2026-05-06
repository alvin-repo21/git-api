'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateDepartment, type DepartmentPayload } from '../api/settings/departments';
import { useAuthStore } from '../stores/authStore';

export function useUpdateDepartment() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: DepartmentPayload }) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return updateDepartment(tenantId, id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-departments', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['ref-departments', tenantId] });
    },
  });
}
