import { RecruitSettingsPage } from '@/features/recruit/components/settings/RecruitSettingsPage';

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <RecruitSettingsPage>{children}</RecruitSettingsPage>;
}
