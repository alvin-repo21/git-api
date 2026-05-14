'use client';

import { UserPlus } from 'lucide-react';

interface ApplicantsHeaderProps {
  totalCount: number;
  onAddCandidate: () => void;
}

export default function ApplicantsHeader({ totalCount, onAddCandidate }: ApplicantsHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-[24px] font-black text-gray-900 leading-tight">Applicants</h1>
        <p className="text-[14px] text-gray-500 mt-0.5">Manage your applicant pipeline</p>
      </div>
      <button
        onClick={onAddCandidate}
        className="flex items-center gap-2 px-5 py-2.5 text-[14px] font-semibold text-white rounded-full transition-colors"
        style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
      >
        <UserPlus size={16} />
        Add Applicant
      </button>
    </div>
  );
}
