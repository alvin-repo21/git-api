'use client';

import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { CalendarCheck, Calendar, List, ClipboardList } from 'lucide-react';

const TABS = [
  {
    id: 'today',
    label: 'Today',
    Icon: CalendarCheck,
    href: (id: string) => `/recruit/interviews/today`,
  },
  {
    id: 'calendar',
    label: 'Calendar',
    Icon: Calendar,
    href: (id: string) => `/recruit/interviews/calendar`,
  },
  {
    id: 'all-interviews',
    label: 'All Interviews',
    Icon: List,
    href: (id: string) => `/recruit/interviews/all-interviews`,
  },
  {
    id: 'feedback',
    label: 'Pending Feedback',
    Icon: ClipboardList,
    href: (id: string) => `/recruit/interviews/pending-feedback`,
  },
];

export function InterviewDetailTabsNav() {
  const pathname = usePathname();
  const params = useParams();
  const interviewId = (params.interviewId as string) ?? '';

  return (
    <div className="flex items-center gap-1 mb-5 shrink-0 border-b border-[#e5e7eb]">
      {TABS.map(({ id, label, Icon, href }) => {
        const tabHref = href(interviewId);
        const isActive = pathname === tabHref || pathname.startsWith(tabHref + '/');

        return (
          <Link
            key={id}
            href={tabHref}
            className="flex items-center gap-1.5 px-4 py-3 text-[13px] font-bold transition-all relative mr-2"
            style={{ color: isActive ? '#111827' : '#9CA3AF' }}
          >
            <Icon size={14} />
            {label}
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
