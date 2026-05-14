'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { addCandidateTag } from '../api/applicants';

export function useAddCandidateTag(candidateId: string) {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();

  return useMutation<void, Error, { tagIds: string[] }>({
    mutationFn: (payload) => {
      if (!tenantId) throw new Error('No tenantId');
      return addCandidateTag(tenantId, candidateId, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tags', tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['applicant-detail'] });
    },
  });
}
