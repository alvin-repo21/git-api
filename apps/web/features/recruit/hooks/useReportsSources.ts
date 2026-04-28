'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchReportsSources } from '../api/reports';

export function useReportsSources() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  return useQuery({
    queryKey: ['reports-sources', tenantId],
    queryFn: () => fetchReportsSources(tenantId ?? undefined),
    staleTime: 30_000,
  });
}
