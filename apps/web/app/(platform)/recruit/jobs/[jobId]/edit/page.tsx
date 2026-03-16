import type { Metadata } from 'next';

import { EditJobPage } from '@/features/recruit/components/jobs/EditJobPage';

interface Props {
  params: Promise<{ jobId: string }>;
}

export const metadata: Metadata = { title: 'Edit Job' };

export default async function Page({ params }: Props) {
  const { jobId } = await params;
  return <EditJobPage jobId={jobId} />;
}
