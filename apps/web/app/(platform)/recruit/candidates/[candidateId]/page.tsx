import type { Metadata } from 'next';

import { CandidateProfilePage } from '@/features/recruit/components/candidates/CandidateProfilePage';

interface Props {
  params: Promise<{ candidateId: string }>;
}

export const metadata: Metadata = { title: 'Candidate Profile' };

export default async function Page({ params }: Props) {
  const { candidateId } = await params;
  return <CandidateProfilePage candidateId={candidateId} />;
}
