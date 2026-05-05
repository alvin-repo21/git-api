'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createLocation, type LocationPayload } from '../api/settings/locations';
import { useAuthStore } from '../stores/authStore';

export function useCreateLocation() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: (payload: LocationPayload) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return createLocation(tenantId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-locations', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['ref-locations', tenantId] });
    },
  });
}
