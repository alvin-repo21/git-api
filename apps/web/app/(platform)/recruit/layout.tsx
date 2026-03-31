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

import AppShell from '@/components/shell/AppShell';
import ToastContainer from '@/components/shell/ToastContainer';
import type { NavItem } from '@/components/shell/Navbar';

// ─── Recruit navigation config ───────────────────────────────────────────────
// Each entry maps to an existing page under app/(platform)/recruit/.
// The badge property is optional — set it when you want to show a count
// (e.g. number of active jobs). In production this would come from an API
// query; for now the values are static placeholders.

const RECRUIT_NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/recruit/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Jobs',
    href: '/recruit/jobs',
    icon: Briefcase,
    badge: 3,
  },
  {
    label: 'Candidates',
    href: '/recruit/candidates',
    icon: Users,
    badge: 30,
  },
  {
    label: 'Interviews',
    href: '/recruit/interviews',
    icon: Calendar,
  },
  {
    label: 'Offers',
    href: '/recruit/offers',
    icon: FileCheck,
  },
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
];

// ─── Layout ──────────────────────────────────────────────────────────────────

interface RecruitLayoutProps {
  children: React.ReactNode;
}

export default function RecruitLayout({ children }: RecruitLayoutProps) {
  return (
    <AppShell navItems={RECRUIT_NAV_ITEMS} moduleName="Recruit" logoHref="/recruit/dashboard">
      {children}
      <ToastContainer />
    </AppShell>
  );
}
