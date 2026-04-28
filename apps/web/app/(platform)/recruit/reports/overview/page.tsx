import type { Metadata } from 'next';
import { ReportsOverview } from '@/features/recruit/components/reports/overview/ReportsOverview';

export const metadata: Metadata = { title: 'Reports — Overview' };

export default function OverviewPage() {
  return <ReportsOverview />;
}
