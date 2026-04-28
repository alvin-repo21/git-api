import ReportsHeader from '@/features/recruit/components/reports/ReportsHeader';
import { ReportsTabsNav } from '@/features/recruit/components/reports/ReportsTabsNav';

interface Props {
  children: React.ReactNode;
}

export default function ReportsLayout({ children }: Props) {
  return (
    <div className="space-y-4">
      <ReportsHeader />
      <ReportsTabsNav />
      <div>{children}</div>
    </div>
  );
}
