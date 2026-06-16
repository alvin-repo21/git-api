'use client';

import { useQuery } from '@tanstack/react-query';
import type { EmploymentTypeFilter } from '@payezy/contracts';
import { useAuthStore } from '../stores/authStore';
import { useDashboardViewStore } from '../stores/dashboardViewStore';
import { fetchDashboard } from '../api/dashboard';

export function useDashboard(opts?: { employmentFilter?: EmploymentTypeFilter }) {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  // PE-303: read viewer picker state so the query refetches when scope changes.
  const scope = useDashboardViewStore((s) => s.scope);
  const viewingUserId = useDashboardViewStore((s) => s.viewingUserId);
  const employmentFilter = opts?.employmentFilter ?? 'all';

  return useQuery({
    // Include scope + viewingUserId + employmentFilter in the key so TanStack
    // Query caches each combination separately and refetches on change.
    queryKey: ['dashboard', tenantId, scope, viewingUserId, employmentFilter],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchDashboard(tenantId, {
        scope,
        ...(viewingUserId != null ? { viewingUserId } : {}),
        employmentFilter,
      });
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}
