'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationListResponse,
} from '../api/notifications';
import { useAuthStore } from '../stores/authStore';

import type { NotificationUnreadCountResponse } from '@payezy/contracts';

const POLL_MS = 30_000;
const PAGE_LIMIT = 20;

const unreadListKey = (tenantId: string | null) =>
  ['notifications', 'unread-list', tenantId] as const;
const unreadCountKey = (tenantId: string | null) =>
  ['notifications', 'unread-count', tenantId] as const;

/**
 * The bell dropdown shows unread items only — read items disappear forever.
 * Polling cadence is 30s; mutations optimistically remove rows / decrement the
 * count, then invalidate to reconcile.
 */
export function useUnreadNotifications() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  return useQuery({
    queryKey: unreadListKey(tenantId),
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchNotifications(tenantId, { unreadOnly: true, page: 1, limit: PAGE_LIMIT });
    },
    enabled: !!tenantId,
    staleTime: POLL_MS,
    refetchInterval: POLL_MS,
    refetchOnWindowFocus: true,
  });
}

export function useUnreadCount() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  return useQuery({
    queryKey: unreadCountKey(tenantId),
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchUnreadCount(tenantId);
    },
    enabled: !!tenantId,
    staleTime: POLL_MS,
    refetchInterval: POLL_MS,
    refetchOnWindowFocus: true,
  });
}

export function useMarkRead() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: string) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return markNotificationRead(tenantId, notificationId);
    },
    onMutate: async (notificationId) => {
      // Optimistically remove the row from the unread list and decrement count.
      await queryClient.cancelQueries({ queryKey: unreadListKey(tenantId) });
      await queryClient.cancelQueries({ queryKey: unreadCountKey(tenantId) });
      const prevList = queryClient.getQueryData<NotificationListResponse>(unreadListKey(tenantId));
      const prevCount = queryClient.getQueryData<NotificationUnreadCountResponse>(
        unreadCountKey(tenantId),
      );

      if (prevList) {
        queryClient.setQueryData<NotificationListResponse>(unreadListKey(tenantId), {
          ...prevList,
          data: prevList.data.filter((n) => n.id !== notificationId),
          meta: { ...prevList.meta, total: Math.max(0, prevList.meta.total - 1) },
        });
      }
      if (prevCount) {
        queryClient.setQueryData<NotificationUnreadCountResponse>(unreadCountKey(tenantId), {
          count: Math.max(0, prevCount.count - 1),
        });
      }

      return { prevList, prevCount };
    },
    onError: (_err, _id, context) => {
      // Roll back optimistic state.
      if (context?.prevList) {
        queryClient.setQueryData(unreadListKey(tenantId), context.prevList);
      }
      if (context?.prevCount) {
        queryClient.setQueryData(unreadCountKey(tenantId), context.prevCount);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: unreadListKey(tenantId) });
      void queryClient.invalidateQueries({ queryKey: unreadCountKey(tenantId) });
    },
  });
}

export function useMarkAllRead() {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return markAllNotificationsRead(tenantId);
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: unreadListKey(tenantId) });
      await queryClient.cancelQueries({ queryKey: unreadCountKey(tenantId) });
      const prevList = queryClient.getQueryData<NotificationListResponse>(unreadListKey(tenantId));
      const prevCount = queryClient.getQueryData<NotificationUnreadCountResponse>(
        unreadCountKey(tenantId),
      );

      queryClient.setQueryData<NotificationListResponse>(unreadListKey(tenantId), {
        data: [],
        meta: { total: 0, page: 1, limit: PAGE_LIMIT, totalPages: 0 },
      });
      queryClient.setQueryData<NotificationUnreadCountResponse>(unreadCountKey(tenantId), {
        count: 0,
      });

      return { prevList, prevCount };
    },
    onError: (_err, _vars, context) => {
      if (context?.prevList) {
        queryClient.setQueryData(unreadListKey(tenantId), context.prevList);
      }
      if (context?.prevCount) {
        queryClient.setQueryData(unreadCountKey(tenantId), context.prevCount);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: unreadListKey(tenantId) });
      void queryClient.invalidateQueries({ queryKey: unreadCountKey(tenantId) });
    },
  });
}
