'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface Props {
  candidateId: string;
}

const TABS = [
  { label: 'Profile', href: (id: string) => `/recruit/applicants/${id}/profile`, exact: false },
  { label: 'Timeline', href: (id: string) => `/recruit/applicants/${id}/timeline`, exact: false },
  {
    label: 'Communication',
    href: (id: string) => `/recruit/applicants/${id}/communication`,
    exact: false,
  },
  { label: 'Review', href: (id: string) => `/recruit/applicants/${id}/review`, exact: false },
  { label: 'Comments', href: (id: string) => `/recruit/applicants/${id}/comments`, exact: false },
];

export function ApplicationsDetailTabsNav({ candidateId }: Props) {
  const pathname = usePathname();

  return (
    <div className="w-full flex items-end gap-6 px-5">
      {TABS.map((tab) => {
        const href = tab.href(candidateId);
        const isActive = tab.exact
          ? pathname === href
          : pathname === href || pathname.startsWith(href + '/');

        const baseClass =
          'h-full rounded-none border-x-0 border-t-0 border-b-2 bg-transparent px-0 py-[15px] text-sm whitespace-nowrap transition-colors';
        const activeClass = 'border-b-[#4f46e5] font-semibold text-[#111827]';
        const inactiveClass = 'border-b-transparent text-[#9ca3af] hover:text-[#374151]';

        return (
          <Link
            key={tab.label}
            href={href}
            className={`h-12.5! ${baseClass} ${isActive ? activeClass : inactiveClass}`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
