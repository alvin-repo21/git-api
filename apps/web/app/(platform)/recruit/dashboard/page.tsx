import type { Metadata } from 'next';

import { PersonalGreeting } from '@/features/recruit/components/dashboard/PersonalGreeting';

export const metadata: Metadata = { title: 'Dashboard' };
export default function Page() {
  return (
    <div className="">
      <PersonalGreeting />
    </div>
  );
}
