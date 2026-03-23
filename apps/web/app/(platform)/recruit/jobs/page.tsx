import JobsPage from '@/features/recruit/components/jobs/JobsPage';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Jobs' };

export default function Page() {
  return <JobsPage />;
}
