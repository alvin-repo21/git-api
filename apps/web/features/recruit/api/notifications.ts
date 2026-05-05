/**
 * In-app notifications inbox API.
 * Backed by:
 *   GET    /recruit/notifications?page&limit&unreadOnly
 *   GET    /recruit/notifications/unread-count
 *   PATCH  /recruit/notifications/:id/read
 *   POST   /recruit/notifications/mark-all-read
 */

import type { InAppNotification, NotificationUnreadCountResponse } from '@payezy/contracts';

import { apiClient } from './client';

export interface NotificationListParams {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}

export interface NotificationListResponse {
  data: InAppNotification[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export async function fetchNotifications(
  tenantId: string,
  params: NotificationListParams = {},
): Promise<NotificationListResponse> {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.unreadOnly) qs.set('unreadOnly', 'true');
  const suffix = qs.toString() ? `?${qs}` : '';
  return apiClient<NotificationListResponse>(`/recruit/notifications${suffix}`, { tenantId });
}

export async function fetchUnreadCount(
  tenantId: string,
): Promise<NotificationUnreadCountResponse> {
  return apiClient<NotificationUnreadCountResponse>(
    '/recruit/notifications/unread-count',
    { tenantId },
  );
}

export async function markNotificationRead(tenantId: string, notificationId: string): Promise<void> {
  await apiClient<void>(`/recruit/notifications/${notificationId}/read`, {
    method: 'PATCH',
    tenantId,
  });
}

export async function markAllNotificationsRead(
  tenantId: string,
): Promise<{ updated: number }> {
  return apiClient<{ updated: number }>('/recruit/notifications/mark-all-read', {
    method: 'POST',
    tenantId,
  });
}
