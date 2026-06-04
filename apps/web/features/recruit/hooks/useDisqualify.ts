'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { DisqualifyCandidate } from '@payezy/contracts';

import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { disqualifyCandidate } from '../api/candidates';
import type { ApplicantDetailResponse } from '../api/applicants';

export interface DisqualifyInput {
  candidateId: string;
  payload: DisqualifyCandidate;
}

export function useDisqualify() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: ({ candidateId, payload }: DisqualifyInput) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return disqualifyCandidate(tenantId, candidateId, payload);
    },
    onSuccess: (_data, { payload }) => {
      queryClient.setQueriesData<ApplicantDetailResponse>(
        { queryKey: ['applicant-detail'] },
        (old) =>
          old
            ? { ...old, application: { ...old.application, status: 'REJECTED' } }
            : old,
      );
      queryClient.invalidateQueries({ queryKey: ['job-applicants'] });
      queryClient.invalidateQueries({ queryKey: ['applicants'] });
      queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId, payload.applicationId] });
      addToast({ type: 'success', title: 'Candidate disqualified' });
    },
    onError: (error) => {
      const msg = error instanceof Error ? error.message : String(error);
      const title = msg.includes('403')
        ? 'Cannot disqualify a withdrawn application without admin rights'
        : msg.includes('400')
          ? 'Application and candidate ID do not match'
          : msg.includes('422')
            ? 'Invalid disqualification reason'
            : 'Failed to disqualify candidate';
      addToast({ type: 'error', title });
    },
  });
}
