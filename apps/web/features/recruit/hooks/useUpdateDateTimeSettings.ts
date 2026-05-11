import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateDateTimeSettings, type UpdateDateTimePayload } from '@/features/recruit/api/settings/dateTime';
import { useAuthStore } from '@/features/recruit/stores/authStore';

export function useUpdateDateTimeSettings() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateDateTimePayload) => {
      if (!tenantId) throw new Error('No tenantId');
      return updateDateTimeSettings(tenantId, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['settings-date-time', tenantId] });
    },
  });
}
