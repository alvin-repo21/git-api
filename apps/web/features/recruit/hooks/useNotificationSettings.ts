'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchNotificationSettings,
  updateNotificationSettings,
} from '../api/notification-settings';
import { useAuthStore } from '../stores/authStore';

import type { UpdateNotificationSettings } from '@payezy/contracts';

const settingsKey = (tenantId: string | null) => ['notification-settings', tenantId] as const;

export function useNotificationSettings() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  return useQuery({
    queryKey: settingsKey(tenantId),
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchNotificationSettings(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}

export function useUpdateNotificationSettings() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateNotificationSettings) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return updateNotificationSettings(tenantId, body);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(settingsKey(tenantId), data);
    },
  });
}
