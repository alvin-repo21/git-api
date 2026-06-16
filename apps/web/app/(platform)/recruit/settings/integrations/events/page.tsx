import IntegrationEventsPage from '@/features/recruit/components/settings/settingsDetails/Integrations/Events/IntegrationEventsPage';
import type { Metadata } from 'next';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';
import SettingsAccessDenied from '@/features/recruit/components/settings/SettingsAccessDenied';

export const metadata: Metadata = { title: 'Settings — Integration Events' };

export default function Page() {
  return (
    <RequireAbility action="read" subject="Integrations" fallback={<SettingsAccessDenied />}>
      <IntegrationEventsPage />
    </RequireAbility>
  );
}
