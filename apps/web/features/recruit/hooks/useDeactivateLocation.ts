'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deactivateLocation } from '../api/settings/locations';
import { useAuthStore } from '../stores/authStore';

export function useDeactivateLocation() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: (id: string) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return deactivateLocation(tenantId, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-locations', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['ref-locations', tenantId] });
    },
  });
}
