'use client';

import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { formatDistanceToNow, parseISO, isValid } from 'date-fns';
import { useRouter } from 'next/navigation';
import type { ApplicantListItem } from '../../api/applicants';
import { STAGE_STYLE } from '../../lib/format';
import { Button } from '@payezy/ui';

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
          <Button
            variant="ghost"
            title="Edit applicant"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(application);
            }}
            className="w-8.5 h-8.5 rounded-lg flex items-center justify-center transition-colors p-0 bg-gray-200 text-gray-500 hover:bg-gray-300"
          >
            <Pencil size={16} />
          </Button>
          {stageKey === 'APPLIED' && (
            <Button
              variant="danger"
              title="Remove from job"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(application.applicationId);
              }}
              className="w-8.5 h-8.5 rounded-lg flex items-center justify-center transition-colors p-0 bg-red-100 text-red-500 hover:bg-red-200"
            >
              <Trash2 size={16} />
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}
