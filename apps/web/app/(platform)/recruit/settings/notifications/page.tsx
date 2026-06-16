import type { Metadata } from 'next';
import SettingsNotifications from '@/features/recruit/components/settings/settingsDetails/Notifications/SettingsNotifications';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';
import SettingsAccessDenied from '@/features/recruit/components/settings/SettingsAccessDenied';

export const metadata: Metadata = { title: 'Settings — Notifications' };

export default function Page() {
  return (
    <RequireAbility action="read" subject="Settings" fallback={<SettingsAccessDenied />}>
      <SettingsNotifications />
    </RequireAbility>
  );
}
