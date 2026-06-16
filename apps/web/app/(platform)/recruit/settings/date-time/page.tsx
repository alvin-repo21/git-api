import SettingsDateTime from '@/features/recruit/components/settings/settingsDetails/DateTime/SettingsDateTime';
import type { Metadata } from 'next';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';
import SettingsAccessDenied from '@/features/recruit/components/settings/SettingsAccessDenied';

export const metadata: Metadata = { title: 'Settings — Date & Time' };

export default function Page() {
  return (
    <RequireAbility action="read" subject="Settings" fallback={<SettingsAccessDenied />}>
      <SettingsDateTime />
    </RequireAbility>
  );
}
