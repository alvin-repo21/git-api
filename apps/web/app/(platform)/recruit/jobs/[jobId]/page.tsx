import type { Metadata } from 'next';

import { JobDetailPage } from '@/features/recruit/components/jobs/JobDetailPage';

// Dynamic segment [jobId] — Next.js passes it as a prop
interface Props {
  params: Promise<{ jobId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  // TODO: fetch job title for the tab title
  return { title: `Job ${jobId}` };
}

export default async function Page({ params }: Props) {
  const { jobId } = await params;
  return <JobDetailPage jobId={jobId} />;
}
