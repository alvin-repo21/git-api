import { ApplicationsComments } from '@/features/recruit/components/applicants/applicantsDetails/Comments/ApplicationsComments';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Comments' };

interface Props {
  params: Promise<{ applicantsId: string }>;
}

export default async function Page({ params }: Props) {
  const { applicantsId } = await params;
  return <ApplicationsComments applicantId={applicantsId} />;
}
