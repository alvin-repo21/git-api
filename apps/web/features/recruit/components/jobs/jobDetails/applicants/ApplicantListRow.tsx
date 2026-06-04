'use client';

import { relativeTime } from './jobUtils';
import { candidateGradient } from '../../../../lib/format';

const SOURCE_LABELS: Record<string, string> = {
  linkedin: 'LinkedIn',
  indeed: 'Indeed',
  reed: 'Reed',
  direct: 'Direct',
  referral: 'Referral',
  cv_library: 'CV-Library',
};
const STAGE_COLORS: Record<string, string> = {
  applied:            '#6366F1',
  screening:          '#6366F1',
  sent_to_client:     '#A78BFA',
  interview:          '#0EA5E9',
  reference_check:    '#F59E0B',
  training:           '#F59E0B',
  dbs:                '#F59E0B',
  stage_2_compliance: '#F59E0B',
  client_interview:   '#0EA5E9',
  offer:              '#22C55E',
  hired:              '#22C55E',
  rejected:           '#EF4444',
  withdrawn:          '#64748B',
};

interface Props {
  applicant: any;
  tags: string[];
  selected: boolean;
  checked: boolean;
  onSelect: (id: string) => void;
  onCheck: (id: string) => void;
}

export default function ApplicantListRow({
  applicant,
  tags,
  selected,
  checked,
  onSelect,
  onCheck,
}: Props) {
  const name = `${applicant.first_name || ''} ${applicant.last_name || ''}`.trim();
  const [g1, g2] = candidateGradient(name);
  const stageColor = STAGE_COLORS[applicant.pipeline_stage] || '#215ae3';

  return (
    <div
      className="flex items-start gap-2.5 px-2 py-2 cursor-pointer transition-all"
      style={{
        background: selected ? '#EFF6FF' : 'white',
        borderLeft: selected ? '3px solid #1D4ED8' : '3px solid transparent',
        borderBottom: '1px solid #F9FAFB',
      }}
      onClick={() => onSelect(applicant.id)}
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          onCheck(applicant.id);
        }}
        className="shrink-0 mt-0.5"
      >
        <div
          className="w-4 h-4 rounded border-2 flex items-center justify-center transition-all cursor-pointer"
          style={{
            borderColor: checked ? '#1D4ED8' : '#D1D5DB',
            background: checked ? '#1D4ED8' : 'white',
          }}
        >
          {checked && (
            <svg width="9" height="9" viewBox="0 0 9 9">
              <path
                d="M1.5 4.5l2 2 4-4"
                stroke="white"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
      </div>

      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[11px] font-black shrink-0"
        style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
      >
        {`${(applicant.first_name || '')[0] || ''}${(applicant.last_name || '')[0] || ''}`.toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex">
          <div className="">
            <p className="text-[13px] font-bold text-gray-900 truncate">{name}</p>
            {applicant.current_title && (
              <p className="text-[11px] text-gray-400 truncate w-30">{applicant.current_title}</p>
            )}
          </div>
          {applicant.rating > 0 && (
            <div className="flex-1 text-right">
              <p className="shrink-0 text-[10px] font-bold text-amber-500">
                {'★'.repeat(applicant.rating)}
              </p>
            </div>
          )}
        </div>
        {tags && tags.length > 0 && (
          <div className="flex items-center gap-1 mt-1 flex-wrap">
            {tags.slice(0, 3).map((t) => (
              <span
                key={t}
                className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
                style={{ background: '#EEF2FF', color: '#3730A3' }}
              >
                #{t}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="text-[9px] text-gray-400">+{tags.length - 3}</span>
            )}
          </div>
        )}
        <div className="flex items-center gap-0.5 flex-wrap">
          <span className="text-[10px] font-semibold capitalize" style={{ color: stageColor }}>
            {applicant.pipeline_stage}
          </span>
          {applicant.source && (
            <>
              <span className="text-gray-200">·</span>
              <span className="text-[10px] text-gray-400">
                via {SOURCE_LABELS[applicant.source] || applicant.source}
              </span>
            </>
          )}
          <span className="text-gray-200">·</span>
          <span className="text-[10px] text-gray-400">{relativeTime(applicant.applied_at)}</span>
        </div>
      </div>
    </div>
  );
}
