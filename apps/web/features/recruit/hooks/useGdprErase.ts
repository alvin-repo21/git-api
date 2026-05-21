'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { gdprEraseCandidate } from '../api/candidates';

export function useGdprErase() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: (candidateId: string) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return gdprEraseCandidate(tenantId, candidateId);
    },
    onSuccess: (_data, candidateId) => {
      queryClient.removeQueries({ queryKey: ['applicant-detail', tenantId, candidateId] });
      queryClient.invalidateQueries({ queryKey: ['applicants'] });
      queryClient.invalidateQueries({ queryKey: ['job-applicants'] });
      addToast({ type: 'success', title: 'Candidate data permanently erased' });
    },
    onError: () => {
      addToast({ type: 'error', title: 'Failed to erase candidate data' });
    },
  });
}
