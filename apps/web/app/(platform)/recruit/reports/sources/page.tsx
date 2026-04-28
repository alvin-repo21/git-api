import type { Metadata } from 'next';
import { ReportsSources } from '@/features/recruit/components/reports/sources/ReportsSources';

export const metadata: Metadata = { title: 'Reports — Sources' };

export default function SourcesPage() {
  return <ReportsSources />;
}
