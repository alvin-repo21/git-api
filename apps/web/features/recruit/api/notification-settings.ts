/**
 * Notification Settings API — tenant-wide channel master toggles.
 * Backed by GET / PUT /recruit/settings/notifications.
 */

import type {
  NotificationSettingsResponse,
  UpdateNotificationSettings,
} from '@payezy/contracts';

import { apiClient } from './client';

export async function fetchNotificationSettings(
  tenantId: string,
): Promise<NotificationSettingsResponse> {
  return apiClient<NotificationSettingsResponse>('/recruit/settings/notifications', {
    tenantId,
  });
}

export async function updateNotificationSettings(
  tenantId: string,
  body: UpdateNotificationSettings,
): Promise<NotificationSettingsResponse> {
  return apiClient<NotificationSettingsResponse>('/recruit/settings/notifications', {
    method: 'PUT',
    body,
    tenantId,
  });
}
