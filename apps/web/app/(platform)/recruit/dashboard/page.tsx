import type { Metadata } from 'next';

import { RecruitDashboard } from '@/features/recruit/components/dashboard/RecruitDashboard';
import { PersonalGreeting } from '@/features/recruit/components/dashboard/PersonalGreeting';
import CompactKPIRow from '@/features/recruit/components/dashboard/CompactKPIRow';

export const metadata: Metadata = { title: 'Dashboard' };

// Server Component — CASL permission check runs here before rendering.
// RecruitDashboard receives no props; it reads server session internally.
export default function Page() {
  return (
  <div className="pt-6 pb-10">
      <PersonalGreeting/>
      {/* <RecruitDashboard />; */}
      <CompactKPIRow/>
  </div>
  )
}
