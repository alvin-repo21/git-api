'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchSettingsDepartments } from '../api/settings/departments';
import { useAuthStore } from '../stores/authStore';

export function useSettingsDepartments(
  status: 'active' | 'inactive' = 'active',
  page = 1,
  limit = 10,
) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['settings-departments', tenantId, status, page, limit],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchSettingsDepartments(tenantId, status, page, limit);
    },
    enabled: !!tenantId,
  });
}
