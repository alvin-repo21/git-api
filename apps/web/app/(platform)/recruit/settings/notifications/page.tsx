import type { Metadata } from 'next';
import SettingsNotifications from '@/features/recruit/components/settings/settingsDetails/Notifications/SettingsNotifications';

export const metadata: Metadata = { title: 'Settings — Notifications' };

export default function Page() {
  return <SettingsNotifications />;
}
