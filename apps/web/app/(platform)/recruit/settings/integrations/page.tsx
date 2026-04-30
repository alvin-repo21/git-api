import SettingsIntegrations from '@/features/recruit/components/settings/settingsDetails/Integrations/SettingsIntegrations';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Settings — Integrations' };

export default function Page() {
  return <SettingsIntegrations />;
}
