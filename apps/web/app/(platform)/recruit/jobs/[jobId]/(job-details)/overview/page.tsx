import type { Metadata } from 'next';

import { JobOverview } from '@/features/recruit/components/jobs/jobDetails/overview/JobOverview';

export const metadata: Metadata = { title: 'Overview' };

interface Props {
  params: Promise<{ jobId: string }>;
}

export default async function Page({ params }: Props) {
  const { jobId } = await params;
  return <JobOverview jobId={jobId} />;
}
