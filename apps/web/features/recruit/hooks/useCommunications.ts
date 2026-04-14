'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import {
  sendCandidateEmail,
  fetchCommunicationHistory,
  fetchEmailTemplates,
  fetchCandidateActivities,
} from '../api/communications';
import type { SendEmailParams } from '../api/communications';

// ── Email Templates ──────────────────────────────────────────────────────

export function useEmailTemplates() {
  const tenantId = useAuthStore((s) => s.activeTenantId ?? '');
  return useQuery({
    queryKey: ['email-templates', tenantId],
    queryFn: () => fetchEmailTemplates(),
    enabled: !!tenantId,
    staleTime: 300_000, // 5 min — templates rarely change
  });
}

// ── Communication History ────────────────────────────────────────────────

export function useCommunicationHistory(candidateId: string | null, page = 1) {
  const tenantId = useAuthStore((s) => s.activeTenantId ?? '');
  return useQuery({
    queryKey: ['communication-history', tenantId, candidateId, page],
    queryFn: () => fetchCommunicationHistory(candidateId!, page),
    enabled: !!tenantId && !!candidateId,
    staleTime: 30_000,
  });
}

// ── Send Email ───────────────────────────────────────────────────────────

export function useSendEmail(candidateId: string) {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId ?? '');

  return useMutation({
    mutationFn: (params: SendEmailParams) => sendCandidateEmail(candidateId, params),
    onSuccess: () => {
      // Invalidate communication history so the new email appears
      void queryClient.invalidateQueries({
        queryKey: ['communication-history', tenantId, candidateId],
      });
      // Also invalidate the applicant detail (which includes communications)
      void queryClient.invalidateQueries({
        queryKey: ['applicant-detail'],
      });
    },
  });
}

// ── Candidate Activities ─────────────────────────────────────────────────

export function useCandidateActivities(candidateId: string | null, page = 1) {
  const tenantId = useAuthStore((s) => s.activeTenantId ?? '');
  return useQuery({
    queryKey: ['candidate-activities', tenantId, candidateId, page],
    queryFn: () => fetchCandidateActivities(candidateId!, page),
    enabled: !!tenantId && !!candidateId,
    staleTime: 30_000,
  });
}
