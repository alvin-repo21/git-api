import type { Metadata } from 'next';

import { JobPipelinePage } from '@/features/recruit/components/pipeline/JobPipelinePage';

interface Props {
  params: Promise<{ jobId: string }>;
}

export const metadata: Metadata = { title: 'Pipeline' };

export default async function Page({ params }: Props) {
  const { jobId } = await params;
  return <JobPipelinePage jobId={jobId} />;
}
