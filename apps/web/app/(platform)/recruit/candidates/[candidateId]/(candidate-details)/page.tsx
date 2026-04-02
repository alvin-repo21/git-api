import { CandidateProfile } from '@/features/recruit/components/candidates/CandidateProfile';
import type { Metadata } from 'next';

interface Props {
  params: Promise<{ candidateId: string }>;
}

export const metadata: Metadata = { title: 'Candidate Profile' };

export default async function Page({ params }: Props) {
  const { candidateId } = await params;
  return <CandidateProfile candidateId={candidateId} />;
}
