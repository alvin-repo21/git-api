'use client';

import { useState } from 'react';
import { ExternalLink, Clock, Pencil } from 'lucide-react';
import type { EmploymentPreference } from '@payezy/contracts';
import { relativeTime, formatShortDate } from '../applicantUtils';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';
import EmploymentPreferenceBadge from '../../EmploymentPreferenceBadge';
import EmploymentPreferenceSegmentedControl from '../../EmploymentPreferenceSegmentedControl';
import { useUpdateEmploymentPreference } from '../../../../hooks/useUpdateEmploymentPreference';
import { useAbility } from '../../../../hooks/useAbility';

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
  candidateId: string;
}

export default function ApplicationsDetails({ applicant, candidateId }: ApplicationsDetailsProps) {
  const { formatDate } = useDateTimeFormat();
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState<EmploymentPreference | null>(null);
  const { mutate: updatePref, isPending } = useUpdateEmploymentPreference();
  const ability = useAbility();
  const canEdit = ability.can('update', 'Application');
  const fullName = `${applicant.first_name || ''} ${applicant.last_name || ''}`.trim();

  const rows: [string, string | null | undefined][] = [
    ['Full Name', fullName],
    ['Email', applicant.email],
    ['Phone', applicant.phone],
    [
      'Address',
      [applicant.address_line_1, applicant.address_line_2, applicant.town, applicant.county, applicant.postcode]
        .filter(Boolean)
        .join(', ') || null,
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
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                Employment Preference
              </span>
              {canEdit && !editing && (
                <button
                  type="button"
                  title="Edit employment preference"
                  onClick={() => {
                    setPending(applicant.employment_preference ?? null);
                    setEditing(true);
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Pencil size={11} />
                </button>
              )}
            </div>
            {editing ? (
              <div className="mt-1.5 space-y-2">
                <EmploymentPreferenceSegmentedControl
                  value={pending}
                  onChange={setPending}
                  disabled={isPending}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      updatePref(
                        { candidateId, value: pending },
                        {
                          onSuccess: () => setEditing(false),
                          onError: () => setEditing(false),
                        },
                      )
                    }
                    className="px-3 py-1 rounded-lg text-[12px] font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {isPending ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setEditing(false)}
                    className="px-3 py-1 rounded-lg text-[12px] font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <span className="mt-0.5">
                <EmploymentPreferenceBadge value={applicant.employment_preference} />
              </span>
            )}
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
