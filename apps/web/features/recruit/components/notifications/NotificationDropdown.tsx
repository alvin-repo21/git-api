'use client';

import { Bell } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@payezy/ui';

import {
  useMarkAllRead,
  useMarkRead,
  useUnreadCount,
  useUnreadNotifications,
} from '@/features/recruit/hooks/useNotifications';

import type { InAppNotification } from '@payezy/contracts';

/**
 * Bell-icon dropdown for the navbar. Shows unread notifications only —
 * once an item is marked read it disappears from the list. Polls every 30s.
 */
export function NotificationDropdown() {
  const { data: list } = useUnreadNotifications();
  const { data: count } = useUnreadCount();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const items: InAppNotification[] = list?.data ?? [];
  const unread = count?.count ?? 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="relative flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-all hover:bg-foreground/[0.04] hover:text-foreground"
          aria-label={`Notifications${unread > 0 ? ` (${unread} unread)` : ''}`}
        >
          <Bell size={20} strokeWidth={1.8} />
          {unread > 0 && (
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger ring-2 ring-white" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={6}
        className="w-96 max-h-[80vh] overflow-hidden rounded-2xl p-0 border border-gray-200 shadow-card-hover"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <span className="text-[14px] font-bold text-gray-900">Notifications</span>
          <button
            type="button"
            disabled={items.length === 0 || markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
            className="text-[12px] font-semibold text-indigo-600 hover:underline disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Mark all read
          </button>
        </div>

        {items.length === 0 ? (
          <div className="px-4 py-10 text-center text-[13px] text-gray-500">
            You&apos;re all caught up
          </div>
        ) : (
          <ul className="overflow-y-auto max-h-[60vh] divide-y divide-gray-100">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => markRead.mutate(item.id)}
                  disabled={markRead.isPending}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  <p className="text-[13px] font-bold text-gray-900">{item.title}</p>
                  <p className="text-[12px] text-gray-500 mt-0.5 line-clamp-2">{item.body}</p>
                  <p className="text-[11px] text-gray-400 mt-1">
                    {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
