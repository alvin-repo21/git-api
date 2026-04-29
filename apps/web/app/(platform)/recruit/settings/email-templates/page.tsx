import type { Metadata } from 'next';
import EmailTemplates from '@/features/recruit/components/settings/settingsDetails/EmailTemplates/EmailTemplates';

export const metadata: Metadata = { title: 'Settings — Email Templates' };

export default function Page() {
  return <EmailTemplates />;
}
