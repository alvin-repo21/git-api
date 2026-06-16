import type { Metadata } from 'next';
import SettingsDepartments from '@/features/recruit/components/settings/settingsDetails/Departments/SettingsDepartments';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';
import SettingsAccessDenied from '@/features/recruit/components/settings/SettingsAccessDenied';

export const metadata: Metadata = { title: 'Settings — Departments' };

export default function Page() {
  return (
    <RequireAbility action="read" subject="Settings" fallback={<SettingsAccessDenied />}>
      <SettingsDepartments />
    </RequireAbility>
  );
}
