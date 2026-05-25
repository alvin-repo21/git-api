'use client';

import { ExternalLink, Clock } from 'lucide-react';
import type { EmploymentPreference } from '@payezy/contracts';
import { relativeTime, formatShortDate } from '../applicantUtils';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';
import EmploymentPreferenceBadge from '../../EmploymentPreferenceBadge';

const RIGHT_TO_WORK_LABEL: Record<string, string> = {
  CONFIRMED: '✓ Confirmed',
  PENDING: 'Pending verification',
  NOT_REQUIRED: 'Not required',
};

interface ApplicationsDetailsProps {
  applicant: {
    first_name: string;
    last_name: string;
    email: string;
    phone?: string | null;
    address_line_1?: string | null;
    address_line_2?: string | null;
    town?: string | null;
    county?: string | null;
    postcode?: string | null;
    legacy_location?: string | null;
    current_title?: string | null;
    experience?: string | null;
    notice_period?: string | null;
    right_to_work?: string | null;
    employment_preference?: EmploymentPreference | null;
    gdpr_consent_at?: string | null;
    applied_at?: string | null;
    linkedin_url?: string | null;
    updated_at?: string | null;
  };
}

export default function ApplicationsDetails({ applicant }: ApplicationsDetailsProps) {
  const { formatDate } = useDateTimeFormat();
  const fullName = `${applicant.first_name || ''} ${applicant.last_name || ''}`.trim();

  const rows: [string, string | null | undefined][] = [
    ['Full Name', fullName],
    ['Email', applicant.email],
    ['Phone', applicant.phone],
    [
      'Address',
      [applicant.address_line_1, applicant.address_line_2, applicant.town, applicant.county, applicant.postcode]
        .filter(Boolean)
        .join(', ') || applicant.legacy_location || null,
    ],
    ['Current Title', applicant.current_title],
    ['Experience', applicant.experience],
    ['Notice Period', applicant.notice_period],
    [
      'Right to Work',
      applicant.right_to_work
        ? (RIGHT_TO_WORK_LABEL[applicant.right_to_work] ?? applicant.right_to_work)
        : null,
    ],
    [
      'GDPR Consent',
      applicant.gdpr_consent_at
        ? `✓ Granted on ${formatShortDate(applicant.gdpr_consent_at, formatDate)}`
        : '✗ Not given',
    ],
    [
      'Applied',
      applicant.applied_at ? formatShortDate(applicant.applied_at, formatDate) : null,
    ],
  ].filter((row): row is [string, string] => !!row[1]);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide">
          Applicant Details
        </div>
        {applicant.updated_at && (
          <span className="flex items-center gap-1 text-[11px] text-gray-400">
            <Clock size={10} />
            Updated {relativeTime(applicant.updated_at)}
          </span>
        )}
      </div>
      <div
        className="rounded-[14px] p-4"
        style={{ border: '1.5px solid #E5E7EB', background: 'white' }}
      >
        <div className="grid grid-cols-2 gap-x-8 gap-y-3">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-col">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                {k}
              </span>
              <span className="text-[13px] text-gray-900 mt-0.5">{v}</span>
            </div>
          ))}
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
              Employment Preference
            </span>
            <span className="mt-0.5">
              <EmploymentPreferenceBadge value={applicant.employment_preference} />
            </span>
          </div>
          {applicant.linkedin_url && (
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                LinkedIn
              </span>
              <a
                href={applicant.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[13px] text-blue-600 hover:underline mt-0.5"
              >
                View profile <ExternalLink size={11} />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
