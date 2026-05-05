'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateLocation, type LocationPayload } from '../api/settings/locations';
import { useAuthStore } from '../stores/authStore';

export function useUpdateLocation() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: LocationPayload }) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return updateLocation(tenantId, id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-locations', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['ref-locations', tenantId] });
    },
  });
}
