import JobActivity from '@/features/recruit/components/jobs/jobDetails/Activity/JobActivity';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Activity' };

export default function Page() {
  return <JobActivity jobId={''} />;
}
