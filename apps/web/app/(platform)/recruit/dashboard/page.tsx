import type { Metadata } from 'next';

import { RecruitDashboard } from '@/features/recruit/components/dashboard/RecruitDashboard';

export const metadata: Metadata = { title: 'Dashboard' };

// Server Component — CASL permission check runs here before rendering.
// RecruitDashboard receives no props; it reads server session internally.
export default function Page() {
  return <RecruitDashboard />;
}
