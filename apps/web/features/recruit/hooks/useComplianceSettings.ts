'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdateComplianceSettings } from '@payezy/contracts';
import { useAuthStore } from '@/features/recruit/stores/authStore';
import { fetchComplianceSettings, updateComplianceSettings } from '@/features/recruit/api/compliance';

export function useComplianceSettings() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  return useQuery({
    queryKey: ['complianceSettings', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchComplianceSettings(tenantId);
    },
    enabled: !!tenantId,
    refetchOnWindowFocus: false,
  });
}

export function useUpdateComplianceSettings() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);
  return useMutation({
    mutationFn: (data: UpdateComplianceSettings) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return updateComplianceSettings(tenantId, data);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['complianceSettings', tenantId] });
    },
  });
}
