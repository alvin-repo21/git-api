'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import type { ApplicantListItem } from '../../api/applicants';
import { candidateGradient, formatCandidateInitials } from '../../lib/format';
import EmploymentPreferenceBadge from './EmploymentPreferenceBadge';
import { Button } from '@payezy/ui';

interface GroupedApplicantHeaderProps {
  candidate: ApplicantListItem;
  count: number;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function GroupedApplicantHeader({
  candidate,
  count,
  isExpanded,
  onToggle,
}: GroupedApplicantHeaderProps) {
  const [hovered, setHovered] = useState(false);
  const fullName = [candidate.firstName, candidate.middleName, candidate.lastName]
    .filter(Boolean)
    .join(' ');
  const [g1, g2] = candidateGradient(fullName);

  return (
    <tr
      className="border-t border-gray-100 cursor-pointer"
      onClick={onToggle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? '#FAFAFA' : 'white',
        borderLeft: hovered ? '3px solid #BFDBFE' : '3px solid transparent',
        boxShadow: hovered ? '0 4px 20px rgba(0,0,0,0.08)' : 'none',
      }}
    >
      <td className="py-3 pl-4 pr-3">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white text-[12px] font-black shrink-0"
            style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
          >
            {formatCandidateInitials(candidate)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <p className="text-[14px] font-semibold text-foreground leading-tight truncate">
                {fullName}
              </p>
              <EmploymentPreferenceBadge value={candidate.employmentPreference} />
            </div>
            {candidate.title && (
              <p className="text-[13px] text-foreground-muted mt-0.5 truncate">{candidate.title}</p>
            )}
          </div>
        </div>
      </td>

      <td className="p-3" />

      <td className="p-3">
        {(candidate.addressLine1 || candidate.town || candidate.postcode) && (
          <div className="text-[14px] font-medium text-gray-700 leading-tight flex items-start gap-2">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-blue-100 text-blue-500 mt-0.5">
              <MapPin size={16} />
            </div>
            <div className="min-w-0">
              <p className="truncate">{candidate.town}</p>
              <p className="truncate text-[13px] text-gray-500 mt-1">
                {[candidate.county, candidate.postcode].filter(Boolean).join(', ')}
              </p>
            </div>
          </div>
        )}
      </td>

      <td className="p-3">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium px-3 py-1 rounded-full bg-violet-50 text-violet-600">
            {count} Applications
          </span>
        </div>
      </td>

      <td className="p-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            aria-expanded={isExpanded}
            aria-label="Toggle applications"
            onClick={(e) => { e.stopPropagation(); onToggle(); }}
            className="w-8.5 h-8.5 rounded-lg flex items-center justify-center transition-colors p-0 bg-gray-200 text-gray-500 hover:bg-gray-300"
          >
            {isExpanded ? (
              <ChevronUp size={16} className="shrink-0" />
            ) : (
              <ChevronDown size={16} className="shrink-0" />
            )}
          </Button>
        </div>
      </td>
    </tr>
  );
}
