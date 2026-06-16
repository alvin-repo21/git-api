import SettingsIntegrations from '@/features/recruit/components/settings/settingsDetails/Integrations/SettingsIntegrations';
import type { Metadata } from 'next';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';
import SettingsAccessDenied from '@/features/recruit/components/settings/SettingsAccessDenied';

export const metadata: Metadata = { title: 'Settings — Integrations' };

export default function Page() {
  return (
    <RequireAbility action="read" subject="Integrations" fallback={<SettingsAccessDenied />}>
      <SettingsIntegrations />
    </RequireAbility>
  );
}
