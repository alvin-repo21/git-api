import type { Metadata } from 'next';
import SettingsTeamPage from '@/features/recruit/components/settings/settingsDetails/Team/SettingsTeamPage';

export const metadata: Metadata = { title: 'Settings — Team & Permissions' };

export default function Page() {
  return <SettingsTeamPage />;
}
