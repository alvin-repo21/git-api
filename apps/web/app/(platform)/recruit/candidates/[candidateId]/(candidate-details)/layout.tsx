import { CandidateDetailHeader } from '@/features/recruit/components/candidates/candidateDetails/CandidatesDetailHeader';
import { CandidateDetailTabsNav } from '@/features/recruit/components/candidates/candidateDetails/CandidatesDetailTabsNav';

interface Props {
  children: React.ReactNode;
  params: Promise<{ candidateId: string }>;
}

export default async function CandidateDetailGroupLayout({ children, params }: Props) {
  const { candidateId } = await params;

  return (
    <div className="space-y-4">
      <CandidateDetailHeader candidateId={candidateId} />
      <div className="bg-white rounded-modal shadow-sm">
        <CandidateDetailTabsNav candidateId={candidateId} />
        <div className="">{children}</div>
      </div>
    </div>
  );
}
