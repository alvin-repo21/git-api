'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchDashboard } from '../api/dashboard';

export function useDashboard() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['dashboard', tenantId],
    queryFn: () => fetchDashboard(tenantId!),
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
