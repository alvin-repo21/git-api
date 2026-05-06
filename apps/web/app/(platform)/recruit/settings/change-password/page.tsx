import SettingsChangePassword from '@/features/recruit/components/settings/settingsDetails/ChangePassword/SettingsChangePassword';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Settings — Change Password' };

export default function Page() {
  return <SettingsChangePassword />;
}
