/**
 * useCandidates — fetches paginated candidates
 *
 * Pass jobId to scope to a specific job's candidates.
 * Omit jobId to fetch all candidates across all jobs.
 */

'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchCandidates } from '../api/candidates';
import type { CandidateFilters } from '../types';

interface UseCandidatesOptions {
  jobId?: string;
  filters?: Partial<CandidateFilters>;
  page?: number;
  pageSize?: number;
  enabled?: boolean;
}

export function useCandidates({
  jobId,
  filters = {},
  page = 1,
  pageSize = 25,
  enabled = true,
}: UseCandidatesOptions = {}) {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['candidates', tenantId, jobId, filters, page, pageSize],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchCandidates(tenantId, jobId, filters, page, pageSize);
    },
    enabled: enabled && !!tenantId,
  });
}
