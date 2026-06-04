import { useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Calendar,
  MessageCircle,
  Star,
  Clock,
  MapPin,
  Briefcase,
  CheckCircle,
} from 'lucide-react';
import { relativeTime, nameToColor } from './jobUtils';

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

interface Applicant {
  applied_at?: string | null;
  source?: string | null;
  location?: string | null;
  right_to_work?: boolean | string | null;
  rating?: number | null;
  pipeline_stage?: string | null;
}

interface Comment {
  id: string;
  content?: string | null;
  profiles?: { full_name?: string | null } | null;
}

interface ApplicantOverviewSidebarProps {
  applicant: Applicant | null;
  comments?: Comment[];
}

export default function ApplicantOverviewSidebar({
  applicant,
  comments,
}: ApplicantOverviewSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  if (!applicant) return null;

  if (collapsed) {
    return (
      <div
        className="shrink-0 flex flex-col items-center pt-4"
        style={{ width: 32, borderLeft: '1.5px solid #F1F5F9' }}
      >
        <button
          onClick={() => setCollapsed(false)}
          className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft size={14} style={{ color: '#9CA3AF' }} />
        </button>
      </div>
    );
  }

  const appliedDate = applicant.applied_at ? new Date(applicant.applied_at) : null;
  const daysInPipeline = appliedDate
    ? Math.max(0, Math.round((Date.now() - appliedDate.getTime()) / 86400000))
    : null;
  const latestComments = (comments ?? []).slice(-2).reverse();
  const stageColor = (applicant.pipeline_stage ? STAGE_COLORS[applicant.pipeline_stage] : null) ?? '#9CA3AF';

  return (
    <div
      className="shrink-0 flex flex-col h-full overflow-y-auto"
      style={{ width: 268, borderLeft: '1.5px solid #F1F5F9' }}
    >
      <div
        className="flex items-center justify-between px-4 py-3 shrink-0"
        style={{ borderBottom: '1px solid #F9FAFB' }}
      >
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-wide">
          Overview
        </span>
        <button
          onClick={() => setCollapsed(true)}
          className="w-5 h-5 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronRight size={12} style={{ color: '#9CA3AF' }} />
        </button>
      </div>

      <div className="flex-1 p-4 space-y-4">
        <div
          className="rounded-[14px] p-4"
          style={{ background: '#F9FAFB', border: '1px solid #F1F5F9' }}
        >
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-wide mb-3">
            Quick Info
          </div>
          <div className="space-y-2.5">
            {(
              [
                [
                  Calendar,
                  'Applied',
                  appliedDate
                    ? appliedDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                    : '—',
                ],
                [
                  Briefcase,
                  'Source',
                  applicant.source
                    ? (SOURCE_LABELS[applicant.source] ?? applicant.source)
                    : '—',
                ],
                [Clock, 'Days in Pipeline', daysInPipeline != null ? `${daysInPipeline}d` : '—'],
                [MapPin, 'Location', applicant.location ?? '—'],
                [
                  CheckCircle,
                  'Right to Work',
                  applicant.right_to_work ? 'Confirmed' : 'Not confirmed',
                ],
              ] as const
            ).map(([Icon, k, v]) => (
              <div key={k} className="flex items-center gap-2">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: '#EEF2FF' }}
                >
                  <Icon size={9} style={{ color: '#4F46E5' }} />
                </div>
                <span className="text-[11px] text-gray-500 flex-1">{k}</span>
                <span className="text-[11px] font-semibold text-gray-700 text-right">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="rounded-[14px] p-4"
          style={{ background: 'white', border: '1px solid #F1F5F9' }}
        >
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-wide mb-2">
            Current Stage
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ background: stageColor }}
            />
            <span className="text-[13px] font-bold" style={{ color: stageColor }}>
              {applicant.pipeline_stage
                ? applicant.pipeline_stage.charAt(0).toUpperCase() +
                  applicant.pipeline_stage.slice(1)
                : 'New'}
            </span>
          </div>
        </div>

        {(applicant.rating ?? 0) > 0 && (
          <div
            className="rounded-[14px] p-4"
            style={{ background: 'white', border: '1px solid #F1F5F9' }}
          >
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-wide mb-2">
              Rating
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={15}
                  fill={n <= (applicant.rating ?? 0) ? '#F59E0B' : 'none'}
                  style={{ color: n <= (applicant.rating ?? 0) ? '#F59E0B' : '#E5E7EB' }}
                />
              ))}
              <span className="text-[12px] font-semibold text-gray-600 ml-1">
                {applicant.rating}/5
              </span>
            </div>
          </div>
        )}

        {latestComments.length > 0 && (
          <div
            className="rounded-[14px] p-4"
            style={{ background: 'white', border: '1px solid #F1F5F9' }}
          >
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-1">
              <MessageCircle size={9} /> Latest Comments
            </div>
            <div className="space-y-3">
              {latestComments.map((c) => {
                const authorName = c.profiles?.full_name ?? 'Team Member';
                const [cg1 = '#818CF8', cg2 = '#60A5FA'] = nameToColor(authorName) ?? [];
                return (
                  <div key={c.id} className="flex items-start gap-2">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] font-black shrink-0"
                      style={{ background: `linear-gradient(135deg,${cg1},${cg2})` }}
                    >
                      {authorName
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0] ?? '')
                        .join('')
                        .toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-bold text-gray-700 truncate">
                        {authorName}
                      </div>
                      <div className="text-[11px] text-gray-500 leading-relaxed line-clamp-2">
                        {c.content}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div
          className="rounded-[14px] p-4"
          style={{ background: '#F9FAFB', border: '1px solid #F1F5F9' }}
        >
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-wide mb-2 flex items-center gap-1">
            <Calendar size={9} /> Next Up
          </div>
          <div className="text-center py-2 text-[11px] text-gray-400">No upcoming events</div>
        </div>
      </div>
    </div>
  );
}
