'use client';

import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { CalendarCheck, Calendar, List, ClipboardList } from 'lucide-react';
import { useInterviewDashboardActions } from '@/features/recruit/hooks/useInterviewDashboardActions';

const TABS = [
  {
    id: 'today',
    label: 'Today',
    Icon: CalendarCheck,
    href: (_id: string) => `/recruit/interviews/today`,
  },
  {
    id: 'calendar',
    label: 'Calendar',
    Icon: Calendar,
    href: (_id: string) => `/recruit/interviews/calendar`,
  },
  {
    id: 'all-interviews',
    label: 'All Interviews',
    Icon: List,
    href: (_id: string) => `/recruit/interviews/all-interviews`,
  },
  {
    id: 'feedback',
    label: 'Pending Feedback',
    Icon: ClipboardList,
    href: (_id: string) => `/recruit/interviews/pending-feedback`,
  },
];

export function InterviewDetailTabsNav() {
  const pathname = usePathname();
  const params = useParams();
  const { data } = useInterviewDashboardActions();
  const pendingFeedbackCount = data?.pendingFeedbackCount ?? 0;
  const interviewId = (params.interviewId as string) ?? '';

  return (
    <div className="flex items-center gap-1 mb-5 shrink-0 border-b border-[#e5e7eb]">
      {TABS.map(({ id, label, Icon, href }) => {
        const tabHref = href(interviewId);
        const isActive = pathname === tabHref || pathname.startsWith(tabHref + '/');
        const showBadge = id === 'feedback' && pendingFeedbackCount > 0;

        return (
          <Link
            key={id}
            href={tabHref}
            className="flex items-center gap-1.5 px-4 py-3 text-[13px] font-bold transition-all relative mr-2"
            style={{ color: isActive ? '#111827' : '#9CA3AF' }}
          >
            <Icon size={14} />
            {label}
            {showBadge && (
              <span className="inline-flex items-center justify-center min-w-4.5 h-4.5 px-1 rounded-full text-[10px] font-black  bg-red-100 text-red-500">
                {pendingFeedbackCount}
              </span>
            )}
            {isActive && (
              <div
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                style={{ background: '#1D4ED8' }}
              />
            )}
          </Link>
        );
      })}
    </div>
  );
}
