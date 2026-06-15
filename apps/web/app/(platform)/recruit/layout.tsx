/**
 * Recruit Module Layout
 *
 * Defines the navigation config for the Recruit module and wraps all
 * recruit pages in the AppShell.
 *
 * This is the ONLY file that knows which nav items the Recruit module
 * has. To add a new page (e.g. "Referrals"), add one entry to
 * RECRUIT_NAV_ITEMS — no changes needed in Navbar or AppShell.
 *
 * When HR, Payroll, Rota, or Onboard modules are built, they will each
 * have their own layout.tsx following this same pattern.
 *
 * WHY 'use client'?
 * The navItems array contains Lucide icon components (React elements with
 * methods). Server Components can only pass plain serializable data
 * (strings, numbers, plain objects) to Client Components. Since icons are
 * non-serializable, this layout must be a Client Component so the icon
 * references never cross the server → client serialization boundary.
 * The platform layout above this remains a Server Component for auth.
 */

'use client';

import {
  LayoutDashboard,
  Briefcase,
  Users,
  Calendar,
  FileCheck,
  BarChart3,
  Settings,
} from 'lucide-react';

import { useMemo } from 'react';
import AppShell from '@/components/shell/AppShell';
import ToastContainer from '@/components/shell/ToastContainer';
import type { NavItem } from '@/components/shell/Navbar';
import { useJobs } from '@/features/recruit/hooks/useJobs';
import { useApplicants } from '@/features/recruit/hooks/useApplicants';
import { useInterviewOverview } from '@/features/recruit/hooks/useInterviewOverview';
import { useOfferStats } from '@/features/recruit/hooks/useOfferStats';
import { useAbility } from '@/features/recruit/hooks/useAbility';

// ─── Layout ──────────────────────────────────────────────────────────────────

interface RecruitLayoutProps {
  children: React.ReactNode;
}

export default function RecruitLayout({ children }: RecruitLayoutProps) {
  const { data: jobsData } = useJobs({ limit: 1, status: 'ACTIVE' });
  const jobCount = jobsData?.total ?? null;

  const { data: applicantsData } = useApplicants({ limit: 1 });
  const applicantCount = applicantsData?.meta.total ?? null;

  const { data: interviewOverview, isSuccess: interviewOverviewReady } = useInterviewOverview();
  const todayInterviewCount = interviewOverviewReady ? (interviewOverview?.interviewsToday || null) : null;

  const { data: offerStats, isSuccess: offerStatsReady } = useOfferStats();
  const activeOfferCount = offerStatsReady ? (offerStats?.pendingApproval || null) : null;

  // PE-395: hide the Offers tab when the role can't view offers (mirrors the
  // backend, which 403s every offers endpoint). Effective permissions come from
  // GET /recruit/me/permissions via useAbility.
  const ability = useAbility();
  const canViewOffers = ability.can('read', 'Offer');
  // PE-402: hide the Interviews tab when the role can't view interviews.
  const canViewInterviews = ability.can('read', 'Interview');

  const navItems: NavItem[] = useMemo(
    () => [
      {
        label: 'Dashboard',
        href: '/recruit/dashboard',
        icon: LayoutDashboard,
      },
      {
        label: 'Jobs',
        href: '/recruit/jobs',
        icon: Briefcase,
        badge: jobCount,
      },
      {
        label: 'Applicants',
        href: '/recruit/applicants',
        icon: Users,
        badge: applicantCount,
      },
      ...(canViewInterviews
        ? [
            {
              label: 'Interviews',
              href: '/recruit/interviews',
              icon: Calendar,
              badge: todayInterviewCount,
            },
          ]
        : []),
      ...(canViewOffers
        ? [
            {
              label: 'Offers',
              href: '/recruit/offers',
              icon: FileCheck,
              badge: activeOfferCount,
            },
          ]
        : []),
      {
        label: 'Reports',
        href: '/recruit/reports',
        icon: BarChart3,
      },
      {
        label: 'Settings',
        href: '/recruit/settings',
        icon: Settings,
      },
    ],
    [jobCount, applicantCount, todayInterviewCount, activeOfferCount, canViewOffers, canViewInterviews],
  );

  return (
    <AppShell navItems={navItems} moduleName="Recruit" logoHref="/recruit/dashboard">
      {children}
      <ToastContainer />
    </AppShell>
  );
}
