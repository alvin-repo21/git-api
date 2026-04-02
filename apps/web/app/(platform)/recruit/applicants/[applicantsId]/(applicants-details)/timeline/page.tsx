import { ApplicationsTimeline } from '@/features/recruit/components/applicants/applicantsDetails/Timeline/ApplicationsTimeline';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Overview' };

interface Props {
  params: Promise<{ applicantsId: string }>;
}

export default async function Page({ params }: Props) {
  const { applicantsId } = await params;
  return <ApplicationsTimeline applicantId={applicantsId} />;
}
