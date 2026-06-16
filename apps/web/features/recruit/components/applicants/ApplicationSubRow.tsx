'use client';

import { useState } from 'react';
import { formatDistanceToNow, parseISO, isValid } from 'date-fns';
import { useRouter } from 'next/navigation';
import type { ApplicantListItem } from '../../api/applicants';
import { STAGE_STYLE } from '../../lib/format';
import ApplicantActionsMenu from './ApplicantActionsMenu';

interface ApplicationSubRowProps {
  application: ApplicantListItem;
  onEdit: (applicant: ApplicantListItem) => void;
  onDelete: (applicationId: string) => void;
}

export default function ApplicationSubRow({
  application,
  onEdit,
  onDelete,
}: ApplicationSubRowProps) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);

  const stageKey = application.stage ?? '';
  const stage = STAGE_STYLE[stageKey] ?? { color: '#6B7280', label: stageKey };

  const relTime = (() => {
    if (!application.appliedAt) return '';
    const d = parseISO(application.appliedAt);
    if (!isValid(d)) return '';
    return formatDistanceToNow(d, { addSuffix: true });
  })();

  return (
    <tr
      className="border-t border-gray-100 cursor-pointer"
      onClick={() => router.push(`/recruit/applicants/${application.applicationId}`)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? '#FAFAFA' : '#FAFAFF',
        borderLeft: hovered ? '3px solid #BFDBFE' : '3px solid transparent',
      }}
    >
      <td className="py-2.5 pl-16 pr-3">
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-[16px] leading-none shrink-0">•</span>
          <p className="text-[14px] font-medium text-gray-700 leading-tight truncate">
            {application.jobTitle}
          </p>
        </div>
      </td>

      <td className="p-3">
        {(application.tags?.length ?? 0) > 0 && (
          <div className="flex items-center gap-1 flex-wrap">
            {(application.tags ?? []).map((tag) => (
              <span
                key={tag.id}
                className="text-[11px] font-medium px-2 py-0.5 rounded-md"
                style={{
                  background: tag.color ? `${tag.color}18` : '#EEF2FF',
                  color: tag.color ?? '#6366F1',
                }}
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}
      </td>

      <td className="p-3" />

      <td className="p-3">
        <p className="text-[14px] font-medium" style={{ color: stage.color }}>
          At {stage.label} stage
        </p>
        <p className="text-[13px] text-foreground-muted mt-0.5 truncate">
          {application.source ? `via ${application.source}` : ''}
          {application.source && relTime ? ' · ' : ''}
          {relTime}
        </p>
      </td>

      <td className="p-3">
        <div className="flex items-center gap-2 shrink-0">
          <ApplicantActionsMenu
            canDelete={stageKey === 'APPLIED'}
            onEdit={() => onEdit(application)}
            onDelete={() => onDelete(application.applicationId)}
          />
        </div>
      </td>
    </tr>
  );
}
