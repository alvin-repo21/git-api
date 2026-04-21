'use client';
import { Users, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@payezy/ui';

const SOURCE_LABELS = {
  indeed: 'Indeed',
  linkedin: 'LinkedIn',
  reed: 'Reed',
  cv_library: 'CV Library',
  direct: 'Direct',
  referral: 'Referral',
  agency: 'Agency',
};

const STAGE_STYLES = {
  APPLIED: { label: 'Applied', bg: '#F3F4F6', color: '#4B5563' },
  SCREENING: { label: 'Screening', bg: '#EFF6FF', color: '#1D4ED8' },
  ASSESSMENT: { label: 'Assessment', bg: '#F5F3FF', color: '#7C3AED' },
  PANEL_INTERVIEW: { label: 'Interview', bg: '#FFFBEB', color: '#B45309' },
  STAKEHOLDER_REVIEW: { label: 'Review', bg: '#FDF4FF', color: '#9333EA' },
  REFERENCE_CHECK: { label: 'Reference', bg: '#F0F9FF', color: '#0369A1' },
  OFFER: { label: 'Offer', bg: '#F0FDF4', color: '#15803D' },
  HIRED: { label: 'Hired', bg: '#DCFCE7', color: '#166534' },
  REJECTED: { label: 'Rejected', bg: '#FEF2F2', color: '#DC2626' },
};

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#1D4ED8,#3B82F6)',
  'linear-gradient(135deg,#7C3AED,#A78BFA)',
  'linear-gradient(135deg,#0EA5E9,#38BDF8)',
  'linear-gradient(135deg,#D97706,#FBBF24)',
  'linear-gradient(135deg,#DC2626,#F87171)',
];

function timeAgo(dateStr: string) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function getInitials(first: string, last: string) {
  return `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase();
}

interface Applicant {
  id: string;
  first_name: string;
  last_name: string;
  source: string;
  pipeline_stage: string;
  applied_at: string;
  jobs?: { title: string };
}

export default function RecentApplicants({ applicants = [], totalCount = 0, loading }: { applicants?: Applicant[]; totalCount?: number; loading: boolean }) {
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
          className="w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)' }}
        >
          <Users size={15} style={{ color: '#1D4ED8' }} />
        </div>
        <span className="text-[14px] font-black text-gray-800 flex-1">Recent Applicants</span>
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
            {applicants.map((applicant, i) => {
              const initials = getInitials(applicant.first_name, applicant.last_name);
              const gradient = AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length];
              const sourceLabel = SOURCE_LABELS[applicant.source as keyof typeof SOURCE_LABELS] || applicant.source;
              const stage = STAGE_STYLES[applicant.pipeline_stage as keyof typeof STAGE_STYLES] ?? STAGE_STYLES.APPLIED;

              return (
                <div
                  key={applicant.id}
                  className="flex items-center gap-3 px-5 py-3.5 cursor-pointer"
                  style={{ transition: 'all 0.2s' }}
                  onClick={() => router.push('/recruit/applicants')}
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
                    style={{ background: gradient }}
                  >
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold text-gray-900 truncate">
                      {applicant.first_name} {applicant.last_name}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {applicant.jobs?.title} · via {sourceLabel}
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
                      {timeAgo(applicant.applied_at)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="px-5 py-3.5 flex items-center justify-between"
            style={{ borderTop: '1px solid rgba(0,0,0,0.04)' }}
          >
            <span className="text-[12px] text-gray-400">
              Showing {applicants.length} of {totalCount}
            </span>
            <button
              onClick={() => router.push('/recruit/applicants')}
              className="flex items-center gap-1.5 text-[13px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              View All {totalCount} Applicants
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
