import type { Metadata } from 'next';
import SettingsCompliance from '@/features/recruit/components/settings/settingsDetails/Compliance/SettingsCompliance';

export const metadata: Metadata = { title: 'Settings — Compliance' };

export default function Page() {
  return <SettingsCompliance />;
}
