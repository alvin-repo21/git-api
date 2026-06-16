import type { Metadata } from 'next';
import SettingsTeamPage from '@/features/recruit/components/settings/settingsDetails/Team/SettingsTeamPage';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';
import SettingsAccessDenied from '@/features/recruit/components/settings/SettingsAccessDenied';

export const metadata: Metadata = { title: 'Settings — Team & Permissions' };

export default function Page() {
  return (
    <RequireAbility action="read" subject="TeamMember" fallback={<SettingsAccessDenied />}>
      <SettingsTeamPage />
    </RequireAbility>
  );
}
