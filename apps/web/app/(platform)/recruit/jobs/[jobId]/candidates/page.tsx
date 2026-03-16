import type { Metadata } from 'next';

import { JobCandidatesPage } from '@/features/recruit/components/candidates/JobCandidatesPage';

interface Props {
  params: Promise<{ jobId: string }>;
}

export const metadata: Metadata = { title: 'Candidates' };

export default async function Page({ params }: Props) {
  const { jobId } = await params;
  return <JobCandidatesPage jobId={jobId} />;
}
