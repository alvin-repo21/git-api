'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchSettingsLocations } from '../api/settings/locations';
import { useAuthStore } from '../stores/authStore';

export function useSettingsLocations(
  status: 'active' | 'inactive' = 'active',
  page = 1,
  limit = 10,
) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['settings-locations', tenantId, status, page, limit],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchSettingsLocations(tenantId, status, page, limit);
    },
    enabled: !!tenantId,
  });
}
