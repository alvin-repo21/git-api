'use client';

import { useQuery } from '@tanstack/react-query';

import { fetchRolePermissionsMatrix } from '../api/role-permissions';
import { useAuthStore } from '../stores/authStore';

export function useRolePermissions() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['role-permissions', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchRolePermissionsMatrix(tenantId);
    },
    enabled: !!tenantId,
  });
}
