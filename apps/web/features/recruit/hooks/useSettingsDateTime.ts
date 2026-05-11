import { useQuery } from '@tanstack/react-query';
import { fetchDateTimeSettings } from '@/features/recruit/api/settings/dateTime';
import { useAuthStore } from '@/features/recruit/stores/authStore';

export function useSettingsDateTime() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  return useQuery({
    queryKey: ['settings-date-time', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId');
      return fetchDateTimeSettings(tenantId);
    },
    enabled: !!tenantId,
    staleTime: Infinity,
  });
}
