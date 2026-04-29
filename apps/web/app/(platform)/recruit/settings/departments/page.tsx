import type { Metadata } from 'next';
import SettingsDepartments from '@/features/recruit/components/settings/settingsDetails/Departments/SettingsDepartments';

export const metadata: Metadata = { title: 'Settings — Departments' };

export default function Page() {
  return <SettingsDepartments />;
}
