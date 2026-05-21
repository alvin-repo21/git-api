'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { starCandidate, unstarCandidate } from '../api/candidates';
import type { ApplicantDetailResponse } from '../api/applicants';

export function useStarApplicant() {
  const tenantId = useAuthStore((state) => state.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((state) => state.addToast);

  return useMutation({
    mutationFn: ({ candidateId, starred }: { candidateId: string; starred: boolean }) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return starred
        ? starCandidate(tenantId, candidateId)
        : unstarCandidate(tenantId, candidateId);
    },
    onSuccess: (_data, { candidateId, starred }) => {
      queryClient.setQueriesData<ApplicantDetailResponse>(
        { queryKey: ['applicant-detail'] },
        (old) => {
          if (!old || old.candidate.id !== candidateId) return old;
          return { ...old, candidate: { ...old.candidate, isStarred: starred } };
        },
      );
      queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId, candidateId] });
      queryClient.invalidateQueries({ queryKey: ['applicants'] });
      addToast({ type: 'success', title: starred ? 'Applicant starred' : 'Applicant unstarred' });
    },
    onError: () => {
      addToast({ type: 'error', title: 'Failed to update star status' });
    },
  });
}
