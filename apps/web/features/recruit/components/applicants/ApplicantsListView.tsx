'use client';

import { Fragment, useState } from 'react';
import { MapPin, Pencil, Star, Trash2 } from 'lucide-react';
import { formatDistanceToNow, parseISO, isValid } from 'date-fns';
import { useRouter } from 'next/navigation';

import type { ApplicantListItem } from '../../api/applicants';
import { candidateGradient, STAGE_STYLE } from '../../lib/format';
import { useGroupedApplicants } from '../../hooks/useGroupedApplicants';

import PaginatedFooter from '../shared/PaginatedFooter';
import { Button } from '@payezy/ui';
import EmploymentPreferenceBadge from './EmploymentPreferenceBadge';
import GroupedApplicantHeader from './GroupedApplicantHeader';
import ApplicationSubRow from './ApplicationSubRow';

function initials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// ── Props ───────────────────────────────────────────────────────────────────

interface ApplicantsListViewProps {
  applicants: ApplicantListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onEdit: (applicant: ApplicantListItem) => void;
  onDelete: (applicationId: string) => void;
}

// ── Component ───────────────────────────────────────────────────────────────

export default function ApplicantsListView({
  applicants,
  total,
  page,
  pageSize,
  totalPages,
  onPageChange,
  onEdit,
  onDelete,
}: ApplicantsListViewProps) {
  const grouped = useGroupedApplicants(applicants);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  function toggleExpanded(candidateId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(candidateId)) {
        next.delete(candidateId);
      } else {
        next.add(candidateId);
      }
      return next;
    });
  }

  return (
    <div>
      {applicants.length === 0 ? (
        <div className="flex items-center justify-center py-16 text-[14px] text-gray-400">
          No applicants found
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <colgroup>
              <col style={{ width: '22%' }} />
              <col style={{ width: '26%' }} />
              <col style={{ width: '23%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '9%' }} />
            </colgroup>
            <tbody>
              {grouped.map((row) => {
                if (row.type === 'single') {
                  return (
                    <ApplicantRow
                      key={row.application.applicationId}
                      applicant={row.application}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  );
                }

                const isExpanded = expandedIds.has(row.candidateId);
                return (
                  <Fragment key={row.candidateId}>
                    <GroupedApplicantHeader
                      candidate={row.candidate}
                      count={row.applications.length}
                      isExpanded={isExpanded}
                      onToggle={() => toggleExpanded(row.candidateId)}
                    />
                    {isExpanded &&
                      row.applications.map((app) => (
                        <ApplicationSubRow
                          key={app.applicationId}
                          application={app}
                          onEdit={onEdit}
                          onDelete={onDelete}
                        />
                      ))}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <PaginatedFooter
        page={page}
        pageSize={pageSize}
        total={total}
        totalPages={totalPages}
        onPageChange={onPageChange}
        itemLabel="applicants"
        className="px-6 py-4"
        style={{ borderTop: '1px solid #F3F4F6' }}
      />
    </div>
  );
}

// ── Row component ───────────────────────────────────────────────────────────

function ApplicantRow({
  applicant,
  onEdit,
  onDelete,
}: {
  applicant: ApplicantListItem;
  onEdit: (applicant: ApplicantListItem) => void;
  onDelete: (applicationId: string) => void;
}) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);

  const fullName = [applicant.firstName, applicant.middleName, applicant.lastName]
    .filter(Boolean)
    .join(' ');
  const [g1, g2] = candidateGradient(fullName);
  const stageKey = applicant.stage ?? '';
  const stage = STAGE_STYLE[stageKey] ?? { color: '#6B7280', label: stageKey };

  const relTime = (() => {
    if (!applicant.appliedAt) return '';
    const d = parseISO(applicant.appliedAt);
    if (!isValid(d)) return '';
    return formatDistanceToNow(d, { addSuffix: true });
  })();

  return (
    <tr
      className="border-t border-gray-100 cursor-pointer"
      onClick={() => router.push(`/recruit/applicants/${applicant.applicationId}`)}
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
          <div className="relative shrink-0">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-white text-[12px] font-black"
              style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
            >
              {initials(applicant.firstName, applicant.lastName)}
            </div>
            {applicant.isStarred && (
              <span
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: '#FFFFFF', boxShadow: '0 0 0 1.5px #F1F5F9' }}
              >
                <Star size={11} fill="#EAB308" style={{ color: '#EAB308' }} />
              </span>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <p className="text-[14px] font-semibold text-foreground leading-tight truncate">
                {fullName}
              </p>
              <EmploymentPreferenceBadge value={applicant.employmentPreference} />
            </div>
            {applicant.title && (
              <p className="text-[13px] text-foreground-muted mt-0.5 truncate">{applicant.title}</p>
            )}
            {applicant.education && (
              <p className="text-[12px] text-gray-400 mt-0.5 truncate">{applicant.education}</p>
            )}
          </div>
        </div>
      </td>

      <td className="p-3">
        <p className="text-[14px] font-medium text-gray-700 leading-tight truncate">
          {applicant.jobTitle}
        </p>
        {(applicant.tags?.length ?? 0) > 0 && (
          <div className="flex items-center gap-1 mt-0.5 flex-wrap">
            {(applicant.tags ?? []).map((tag) => (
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

      <td className="p-3">
        {(applicant.addressLine1 || applicant.town || applicant.postcode) && (
          <div className="text-[14px] font-medium text-gray-700 leading-tight flex items-start gap-2">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-blue-100 text-blue-500 mt-0.5">
              <MapPin size={16} />
            </div>
            <div className="min-w-0">
              <p className="truncate">{applicant.town}</p>
              <p className="truncate text-[13px] text-gray-500 mt-1">
                {[applicant.county, applicant.postcode].filter(Boolean).join(', ')}
              </p>
            </div>
          </div>
        )}
      </td>

      <td className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[14px] font-medium" style={{ color: stage.color }}>
              At {stage.label} stage
            </p>
            <p className="text-[13px] text-foreground-muted mt-0.5 truncate">
              {applicant.source ? `via ${applicant.source}` : ''}
              {applicant.source && relTime ? ' · ' : ''}
              {relTime}
            </p>
          </div>
        </div>
      </td>
      <td className="p-3">
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            title="Edit applicant"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(applicant);
            }}
            className="w-8.5 h-8.5 rounded-lg flex items-center justify-center transition-colors p-0 bg-gray-200 text-gray-500 hover:bg-gray-300"
          >
            <Pencil size={16} className="" />
          </Button>
          {stageKey === 'APPLIED' && (
            <Button
              variant="danger"
              title="Remove from job"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(applicant.applicationId);
              }}
              className="w-8.5 h-8.5 rounded-lg flex items-center justify-center transition-colors p-0 bg-red-100 text-red-500 hover:bg-red-200"
            >
              <Trash2 size={16} className="" />
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}
