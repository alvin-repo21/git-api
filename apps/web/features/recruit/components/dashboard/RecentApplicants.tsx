'use client';
import { Users, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@payezy/ui';
import type { DashboardRecentApplicant } from '@payezy/contracts';
import { candidateGradient } from '../../lib/format';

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

// PE-310 universal 12-stage pipeline.
// PE-311: labels here are intentionally abbreviated for the compact widget column
// (e.g. "Sent" not "Sent to Client"). They diverge from APPLICATION_STATUS_LABELS
// by design — not a bug. If canonical labels are ever needed here, introduce
// APPLICATION_STATUS_SHORT_LABELS in @payezy/contracts instead of widening this map.
const STAGE_STYLES: Record<string, { label: string; bg: string; color: string }> = {
  APPLIED: { label: 'Applied', bg: 'rgba(99,102,241,0.12)', color: '#6366F1' },
  SCREENING: { label: 'Screening', bg: 'rgba(99,102,241,0.25)', color: '#4F46E5' },
  SENT_TO_CLIENT: { label: 'Sent', bg: 'rgba(167,139,250,0.25)', color: '#7C3AED' },
  INTERVIEW: { label: 'Interview', bg: 'rgba(14,165,233,0.25)', color: '#0284C7' },
  REFERENCE_CHECK: { label: 'Reference', bg: 'rgba(245,158,11,0.15)', color: '#B45309' },
  TRAINING: { label: 'Training', bg: 'rgba(245,158,11,0.25)', color: '#B45309' },
  DBS: { label: 'DBS', bg: 'rgba(245,158,11,0.35)', color: '#B45309' },
  STAGE_2_COMPLIANCE: { label: 'Stage 2', bg: 'rgba(245,158,11,0.45)', color: '#B45309' },
  CLIENT_INTERVIEW: { label: 'Client', bg: 'rgba(14,165,233,0.50)', color: '#0369A1' },
  OFFER: { label: 'Offer', bg: 'rgba(34,197,94,0.30)', color: '#15803D' },
  HIRED: { label: 'Hired', bg: '#22C55E', color: '#fff' },
  REJECTED: { label: 'Rejected', bg: 'rgba(239,68,68,0.12)', color: '#DC2626' },
  WITHDRAWN: { label: 'Withdrawn', bg: 'rgba(100,116,139,0.12)', color: '#64748B' },
};

function getInitials(name: string) {
  const parts = name.trim().split(' ');
  return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase();
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export default function RecentApplicants({
  applicants = [],
  loading,
}: {
  applicants?: DashboardRecentApplicant[];
  loading: boolean;
}) {
  const router = useRouter();

  return (
    <div
      className="rounded-modal overflow-hidden"
      style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
    >
      <div
        className="flex items-center gap-3 px-5 py-4"
        style={{ borderBottom: '1px solid #F1F5F9' }}
      >
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)' }}
        >
          <Users size={15} style={{ color: '#1D4ED8' }} />
        </div>
        <span className="text-[15px] font-bold text-gray-800 flex-1">Recent Applicants</span>
        <Button
          variant="outline"
          onClick={() => router.push('/recruit/applicants')}
          className="text-[12px] font-semibold transition-colors h-8 rounded-full"
        >
          View All
        </Button>
      </div>

      {loading ? (
        <div className="divide-y" style={{ borderColor: 'rgba(0,0,0,0.04)' }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3.5 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0" />
              <div className="flex-1">
                <div className="h-3.5 w-32 bg-gray-200 rounded mb-1.5" />
                <div className="h-3 w-40 bg-gray-200 rounded" />
              </div>
              <div className="h-6 w-16 bg-gray-200 rounded-full" />
            </div>
          ))}
        </div>
      ) : (
        <div>
          <div className="divide-y" style={{ borderColor: 'rgba(0,0,0,0.04)' }}>
            {applicants.map((applicant) => {
              const initials = getInitials(applicant.name);
              const [g1, g2] = candidateGradient(applicant.name);
              const sourceLabel = SOURCE_LABELS[applicant.source] ?? applicant.source;
              const stage = STAGE_STYLES[applicant.stage] ?? STAGE_STYLES['APPLIED']!;

              return (
                <div
                  key={applicant.applicationId}
                  className="flex items-center gap-3 px-5 py-3.5 cursor-pointer"
                  style={{ transition: 'all 0.2s' }}
                  onClick={() => router.push(`/recruit/applicants/${applicant.applicationId}`)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateX(4px)';
                    e.currentTarget.style.background =
                      'linear-gradient(90deg,rgba(59,130,246,0.04),transparent)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-[0px_2px_8px_rgba(0,0,0,0.12)]"
                    style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
                  >
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-bold text-gray-900 truncate">{applicant.name}</p>
                    <p className="text-[12px] text-gray-500 truncate">
                      {applicant.role} · via {sourceLabel}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: stage.bg, color: stage.color }}
                    >
                      {stage.label}
                    </span>
                    <span className="text-[11px] text-gray-400">
                      {timeAgo(applicant.created_at)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-5 py-3.5" style={{ borderTop: '1px solid rgba(0,0,0,0.04)' }}>
            <button
              onClick={() => router.push('/recruit/applicants')}
              className="flex items-center gap-1.5 text-[13px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              View all applicants <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
