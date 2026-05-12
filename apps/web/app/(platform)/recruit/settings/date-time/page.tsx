import SettingsDateTime from '@/features/recruit/components/settings/settingsDetails/DateTime/SettingsDateTime';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Settings — Date & Time' };

export default function Page() {
  return <SettingsDateTime />;
}
