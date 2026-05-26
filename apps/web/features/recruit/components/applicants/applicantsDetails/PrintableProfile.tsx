'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { candidateGradient } from '../../../lib/format';
import type { ApplicantDetailResponse } from '../../../api/applicants';

// PE-310 universal 12-stage pipeline.
const STAGE_LABELS: Record<string, string> = {
  APPLIED: 'Applied',
  SCREENING: 'Screening',
  SENT_TO_CLIENT: 'Sent to Client',
  INTERVIEW: 'Interview',
  REFERENCE_CHECK: 'Reference Check',
  TRAINING: 'Training',
  DBS: 'DBS',
  STAGE_2_COMPLIANCE: 'Stage 2 Compliance',
  CLIENT_INTERVIEW: 'Client Interview',
  OFFER: 'Offer',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
};

const SOURCE_LABELS: Record<string, string> = {
  DIRECT: 'Direct',
  LINKEDIN: 'LinkedIn',
  REED: 'Reed',
  INDEED: 'Indeed',
  REFERRAL: 'Referral',
  CV_LIBRARY: 'CV Library',
  AGENCY: 'Agency',
  OTHER: 'Other',
};

const RIGHT_TO_WORK_LABELS: Record<string, string> = {
  CONFIRMED: 'Confirmed',
  PENDING: 'Pending',
  NOT_REQUIRED: 'Not Required',
};

export default function PrintableProfile({ data }: { data: ApplicantDetailResponse }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { candidate, application } = data;
  const fullName = [candidate.firstName, candidate.middleName, candidate.lastName].filter(Boolean).join(' ');
  const [g1, g2] = candidateGradient(fullName);
  const ini = `${candidate.firstName[0] ?? ''}${candidate.lastName[0] ?? ''}`.toUpperCase();
  const printDate = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  const details = [
    {
      label: 'Applied',
      value: application.appliedAt
        ? new Date(application.appliedAt).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        : null,
    },
    {
      label: 'Days in Pipeline',
      value: application.daysInPipeline != null ? `${application.daysInPipeline} days` : null,
    },
    {
      label: 'Source',
      value: candidate.source ? (SOURCE_LABELS[candidate.source] ?? candidate.source) : null,
    },
    {
      label: 'Address',
      value:
        [
          candidate.addressLine1,
          candidate.addressLine2,
          candidate.town,
          candidate.county,
          candidate.postcode,
        ]
          .filter(Boolean)
          .join(', ') || candidate.legacyLocation || null,
    },
    {
      label: 'Right to Work',
      value: candidate.rightToWork
        ? (RIGHT_TO_WORK_LABELS[candidate.rightToWork] ?? candidate.rightToWork)
        : null,
    },
    { label: 'Education', value: candidate.education ?? null },
    { label: 'Notice Period', value: candidate.noticePeriod ?? null },
    {
      label: 'GDPR Consent',
      value: candidate.gdprConsentAt
        ? new Date(candidate.gdprConsentAt).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        : null,
    },
  ].filter((d): d is { label: string; value: string } => d.value !== null && d.value !== '');

  const detailRows: (typeof details)[] = [];
  for (let i = 0; i < details.length; i += 2) {
    detailRows.push(details.slice(i, i + 2));
  }

  const tags = candidate.tags ?? [];

  if (!mounted) return null;

  return createPortal(
    <div id="print-profile-root">
      <style>{`
        @media print {
          body > *:not(#print-profile-root) { display: none !important; }
          #print-profile-root {
            display: block !important;
            padding: 32px;
            background: white;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          }
          #print-avatar {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          @page { margin: 0; size: A4; }
        }
        #print-profile-root { display: none; }
      `}</style>

      {/* Print header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
          paddingBottom: 12,
          borderBottom: '2px solid #4F46E5',
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 14, color: '#4F46E5', letterSpacing: '0.05em' }}>
          PAYEZY RECRUIT
        </span>
        <span style={{ fontSize: 12, color: '#6B7280' }}>{printDate}</span>
      </div>

      {/* Candidate block */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
        <div
          id="print-avatar"
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: `linear-gradient(135deg,${g1},${g2})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 900,
            fontSize: 16,
            flexShrink: 0,
            printColorAdjust: 'exact',
          }}
        >
          {ini}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 20, color: '#111827' }}>{fullName}</span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: '2px 10px',
                borderRadius: 99,
                background: '#EEF2FF',
                color: '#4F46E5',
                printColorAdjust: 'exact',
              }}
            >
              {STAGE_LABELS[application.status] ?? application.status}
            </span>
          </div>
          {candidate.currentTitle && (
            <div style={{ fontSize: 13, color: '#6B7280', marginTop: 2 }}>
              {candidate.currentTitle}
            </div>
          )}
        </div>
      </div>

      {/* Contact row */}
      {(() => {
        const addr = [candidate.town, candidate.postcode].filter(Boolean).join(', ') || candidate.legacyLocation || '';
        return candidate.email || candidate.phone || addr ? (
          <div
            style={{
              fontSize: 12,
              color: '#374151',
              marginBottom: 20,
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            {candidate.email && <span>✉ {candidate.email}</span>}
            {candidate.phone && <span>· {candidate.phone}</span>}
            {addr && <span>· {addr}</span>}
          </div>
        ) : null;
      })()}

      {/* Job section */}
      <div
        style={{
          marginBottom: 20,
          padding: '12px 16px',
          border: '1px solid #E5E7EB',
          borderRadius: 8,
        }}
      >
        <div
          style={{
            fontSize: 10,
            fontWeight: 700,
            color: '#9CA3AF',
            letterSpacing: '0.08em',
            marginBottom: 4,
          }}
        >
          JOB APPLIED FOR
        </div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>
          {application.jobTitle}
        </div>
      </div>

      {/* Details grid */}
      {detailRows.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20 }}>
          <tbody>
            {detailRows.map((row, i) => (
              <tr key={i}>
                {row.map((cell) => (
                  <td
                    key={cell.label}
                    style={{
                      width: '50%',
                      padding: '10px 14px',
                      border: '1px solid #E5E7EB',
                      verticalAlign: 'top',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: '#9CA3AF',
                        letterSpacing: '0.06em',
                        marginBottom: 3,
                      }}
                    >
                      {cell.label.toUpperCase()}
                    </div>
                    <div style={{ fontSize: 13, color: '#111827', fontWeight: 500 }}>
                      {cell.value}
                    </div>
                  </td>
                ))}
                {row.length === 1 && <td style={{ width: '50%', border: '1px solid #E5E7EB' }} />}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: '#9CA3AF',
              letterSpacing: '0.08em',
              marginBottom: 8,
            }}
          >
            TAGS
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {tags.map((tag) => (
              <span
                key={tag.id}
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: 99,
                  background: '#F3F4F6',
                  color: '#374151',
                }}
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div
        style={{
          marginTop: 32,
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 10,
          color: '#9CA3AF',
          borderTop: '1px solid #F1F5F9',
          paddingTop: 8,
        }}
      >
        <span>{window.location.href}</span>
        <span>Printed: {printDate}</span>
      </div>
    </div>,
    document.body,
  );
}
