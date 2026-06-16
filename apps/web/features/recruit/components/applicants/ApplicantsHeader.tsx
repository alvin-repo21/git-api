'use client';

import { UserPlus } from 'lucide-react';

import { useAbility } from '../../hooks/useAbility';

interface ApplicantsHeaderProps {
  totalCount: number;
  onAddCandidate: () => void;
}

export default function ApplicantsHeader({ totalCount, onAddCandidate }: ApplicantsHeaderProps) {
  // PE-403: the Add Applicant flow creates a candidate then an application, so
  // it needs BOTH create:Candidate and update:Application (the create-application
  // endpoint is gated on update, not create — see PE-403). Mirror that here so
  // the button only shows when the user can actually complete the flow.
  const ability = useAbility();
  const canAddApplicant =
    ability.can('create', 'Candidate') && ability.can('update', 'Application');

  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-[24px] font-black text-gray-900 leading-tight">Applicants</h1>
        <p className="text-[14px] text-gray-500 mt-0.5">Manage your applicant pipeline</p>
      </div>
      {canAddApplicant && (
        <button
          onClick={onAddCandidate}
          className="flex items-center gap-2 px-5 py-2.5 text-[14px] font-semibold text-white rounded-full transition-colors"
          style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
        >
          <UserPlus size={16} />
          Add Applicant
        </button>
      )}
    </div>
  );
}
