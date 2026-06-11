'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { addApplicationTag } from '../api/applicants';

export function useAddApplicationTag(applicationId: string) {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();

  return useMutation<void, Error, { tagIds: string[] }>({
    mutationFn: (payload) => {
      if (!tenantId) throw new Error('No tenantId');
      return addApplicationTag(tenantId, applicationId, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['applicants', tenantId] });
    },
  });
}
