'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { removeCandidateTag } from '../api/applicants';

export function useRemoveCandidateTag(candidateId: string) {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation<void, Error, string>({
    mutationFn: (tagId) => {
      if (!tenantId) throw new Error('No tenantId');
      return removeCandidateTag(tenantId, candidateId, tagId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['tags', tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['applicants', tenantId] });
    },
    onError: () => {
      addToast({ type: 'error', title: 'Failed to remove tag' });
    },
  });
}
