'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { EmploymentPreference, ApplicantDetailResponse } from '@payezy/contracts';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { updateCandidate } from '../api/candidates';

export function useUpdateEmploymentPreference() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: ({
      candidateId,
      value,
    }: {
      candidateId: string;
      value: EmploymentPreference | null;
    }) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return updateCandidate(tenantId, candidateId, { employmentPreference: value });
    },
    onMutate: async ({ value }) => {
      await queryClient.cancelQueries({ queryKey: ['applicant-detail', tenantId] });
      queryClient.setQueriesData<ApplicantDetailResponse>(
        { queryKey: ['applicant-detail', tenantId] },
        (old) =>
          old ? { ...old, candidate: { ...old.candidate, employmentPreference: value } } : old,
      );
    },
    onError: () => {
      // Roll back by invalidating — forces a server refetch to restore correct state
      queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId] });
      addToast({ type: 'error', title: 'Failed to update employment preference' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['applicants', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['job-applicants', tenantId] });
      addToast({ type: 'success', title: 'Employment preference updated' });
    },
  });
}
