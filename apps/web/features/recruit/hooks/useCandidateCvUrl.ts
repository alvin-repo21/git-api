'use client';

import { useQuery } from '@tanstack/react-query';

import { fetchCandidateCvUrl } from '../api/candidates';
import { useAuthStore } from '../stores/authStore';

/**
 * PE-191 — fetches a pre-signed / SAS URL for a candidate's current CV.
 *
 * The URL is short-lived (1-hour TTL backend-side) and must never be cached
 * across reloads. We mirror that here with a 30-second staleTime so the inline
 * preview re-uses the same URL within a tab session, then re-fetches.
 *
 * Pass `enabled: false` (default behaviour when `candidateId` is null) to skip
 * the fetch — the Applicant Detail page only enables this once it has read
 * `candidate.cvS3Key` from the joined detail response.
 */
export function useCandidateCvUrl(candidateId: string | null, hasCv: boolean) {
  const tenantId = useAuthStore((s) => s.activeTenantId ?? '');
  return useQuery({
    queryKey: ['candidate-cv-url', tenantId, candidateId],
    queryFn: () => fetchCandidateCvUrl(tenantId, candidateId!),
    enabled: !!tenantId && !!candidateId && hasCv,
    staleTime: 30_000,
    // Don't retry — a 404 means "no CV", which the caller treats as a normal state.
    retry: false,
  });
}
