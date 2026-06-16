import type { Metadata } from 'next';
import EmailTemplates from '@/features/recruit/components/settings/settingsDetails/EmailTemplates/EmailTemplates';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';
import SettingsAccessDenied from '@/features/recruit/components/settings/SettingsAccessDenied';

export const metadata: Metadata = { title: 'Settings — Email Templates' };

export default function Page() {
  return (
    <RequireAbility action="read" subject="EmailTemplate" fallback={<SettingsAccessDenied />}>
      <EmailTemplates />
    </RequireAbility>
  );
}
