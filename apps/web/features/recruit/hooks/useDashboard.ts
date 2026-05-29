'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { useDashboardViewStore } from '../stores/dashboardViewStore';
import { fetchDashboard } from '../api/dashboard';

export function useDashboard() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  // PE-303: read viewer picker state so the query refetches when scope changes.
  const scope = useDashboardViewStore((s) => s.scope);
  const viewingUserId = useDashboardViewStore((s) => s.viewingUserId);

  return useQuery({
    // Include scope + viewingUserId in the key so TanStack Query caches each
    // viewer separately and refetches automatically when the picker changes.
    queryKey: ['dashboard', tenantId, scope, viewingUserId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchDashboard(tenantId, {
        scope,
        ...(viewingUserId != null ? { viewingUserId } : {}),
      });
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
