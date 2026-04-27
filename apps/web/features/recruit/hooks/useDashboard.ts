'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { fetchDashboard } from '../api/dashboard';

export function useDashboard() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['dashboard', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchDashboard(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
