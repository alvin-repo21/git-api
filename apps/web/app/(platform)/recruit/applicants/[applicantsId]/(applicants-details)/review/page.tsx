import { ApplicationsReview } from '@/features/recruit/components/applicants/applicantsDetails/Review/ApplicationsReview';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Review' };

interface Props {
  params: Promise<{ applicantsId: string }>;
}

export default async function Page({ params }: Props) {
  const { applicantsId } = await params;
  return <ApplicationsReview applicantId={applicantsId} />;
}
