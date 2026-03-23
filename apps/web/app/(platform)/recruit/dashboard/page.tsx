import type { Metadata } from 'next';

import { PersonalGreeting } from '@/features/recruit/components/dashboard/PersonalGreeting';
import CompactKPIRow from '@/features/recruit/components/dashboard/CompactKPIRow';

export const metadata: Metadata = { title: 'Dashboard' };
export default function Page() {
  return (
    <div className="pt-6 pb-10">
      <PersonalGreeting />
      <CompactKPIRow />
    </div>
  );
}
