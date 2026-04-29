'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchReportsOverview } from '../api/reports';

export function useReportsOverview() {
  const tenantId = useAuthStore((s) => s.activeTenantId ?? '');
  return useQuery({
    queryKey: ['reports-overview', tenantId],
    queryFn: () => fetchReportsOverview(tenantId),
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
