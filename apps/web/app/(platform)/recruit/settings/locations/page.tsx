import type { Metadata } from 'next';
import SettingsLocations from '@/features/recruit/components/settings/settingsDetails/Locations/SettingsLocations';

export const metadata: Metadata = { title: 'Settings — Locations' };

export default function Page() {
  return <SettingsLocations />;
}
