import type { Metadata } from 'next';

import { JobPipeline } from '@/features/recruit/components/jobs/jobDetails/pipeline/JobPipeline';

export const metadata: Metadata = { title: 'Pipeline' };

interface Props {
  params: Promise<{ jobId: string }>;
}

export default async function Page({ params }: Props) {
  const { jobId } = await params;
  return <JobPipeline jobId={jobId} />;
}
