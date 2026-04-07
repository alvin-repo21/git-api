import { ApplicationsCommunication } from '@/features/recruit/components/applicants/applicantsDetails/Communication/ApplicationsCommunication';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Communication' };

interface Props {
  params: Promise<{ applicantsId: string }>;
}

export default async function Page({ params }: Props) {
  const { applicantsId } = await params;
  return <ApplicationsCommunication applicantId={applicantsId} />;
}
