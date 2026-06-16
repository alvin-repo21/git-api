import type { Metadata } from 'next';
import SettingsCompliance from '@/features/recruit/components/settings/settingsDetails/Compliance/SettingsCompliance';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';
import SettingsAccessDenied from '@/features/recruit/components/settings/SettingsAccessDenied';

export const metadata: Metadata = { title: 'Settings — Compliance' };

export default function Page() {
  return (
    <RequireAbility action="read" subject="Settings" fallback={<SettingsAccessDenied />}>
      <SettingsCompliance />
    </RequireAbility>
  );
}
