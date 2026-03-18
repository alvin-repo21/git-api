/**
 * useJobs — fetches paginated job listings with filters
 *
 * This hook encapsulates the TanStack Query setup for jobs.
 * Components call this hook — they never call fetchJobs() directly.
 *
 * The query key includes all filters so the cache is keyed correctly:
 * ['jobs', tenantId, filters, page] → each unique combination is cached separately.
 *
 * Usage:
 *   const { data, isLoading, error } = useJobs({ status: 'ACTIVE' })
 */

'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchJobs } from '../api/jobs';
import type { JobFilters } from '../types';

interface UseJobsOptions {
  filters?: Partial<JobFilters>;
  page?: number;
  pageSize?: number;
  enabled?: boolean;
}

export function useJobs({
  filters = {},
  page = 1,
  pageSize = 25,
  enabled = true,
}: UseJobsOptions = {}) {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['jobs', tenantId, filters, page, pageSize],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchJobs(tenantId, filters, page, pageSize);
    },
    enabled: enabled && !!tenantId,
  });
}
