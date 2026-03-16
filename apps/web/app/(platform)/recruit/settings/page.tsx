import type { Metadata } from 'next';

import { RecruitSettingsPage } from '@/features/recruit/components/settings/RecruitSettingsPage';

export const metadata: Metadata = { title: 'Settings' };

export default function Page() {
  return <RecruitSettingsPage />;
}
