'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { label: 'Overview', href: '/recruit/reports/overview' },
  { label: 'Pipeline', href: '/recruit/reports/pipeline' },
  { label: 'Sources', href: '/recruit/reports/sources' },
  { label: 'Team', href: '/recruit/reports/team' },
];

export function ReportsTabsNav() {
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-1 mb-0 shrink-0 border-b border-[#e5e7eb]">
      {TABS.map((tab) => {
        const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/');
        return (
          <Link
            key={tab.label}
            href={tab.href}
            className="flex items-center px-4 py-3 text-[13px] font-bold transition-all relative mr-2"
            style={{ color: isActive ? '#111827' : '#9CA3AF' }}
          >
            {tab.label}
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
