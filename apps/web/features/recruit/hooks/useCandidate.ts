'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchCandidateDetail } from '../api/candidates';

export function useCandidate(candidateId: string | null) {
  const tenantId = useAuthStore((s) => s.activeTenantId ?? '');
  return useQuery({
    queryKey: ['candidate', tenantId, candidateId],
    queryFn: () => fetchCandidateDetail(tenantId, candidateId!),
    enabled: !!tenantId && !!candidateId,
    staleTime: 60_000,
  });
}
