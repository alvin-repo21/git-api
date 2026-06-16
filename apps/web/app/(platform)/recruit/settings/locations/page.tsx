import type { Metadata } from 'next';
import SettingsLocations from '@/features/recruit/components/settings/settingsDetails/Locations/SettingsLocations';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';
import SettingsAccessDenied from '@/features/recruit/components/settings/SettingsAccessDenied';

export const metadata: Metadata = { title: 'Settings — Locations' };

export default function Page() {
  return (
    <RequireAbility action="read" subject="Settings" fallback={<SettingsAccessDenied />}>
      <SettingsLocations />
    </RequireAbility>
  );
}
