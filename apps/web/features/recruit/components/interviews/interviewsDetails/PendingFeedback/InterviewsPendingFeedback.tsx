'use client';

import { AlertTriangle, Clock } from 'lucide-react';
import { nameToColor, initials } from './interviewUtils';

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

const DUMMY_INTERVIEWS = [
  {
    id: 'iv-1',
    title: 'Technical Interview — Round 2',
    interview_type: 'technical',
    round: 2,
    status: 'completed',
    scorecard_submitted: false,
    scheduled_at: daysAgo(3),
    interviewer_id: 'u-1',
    applicants: { first_name: 'Sarah', last_name: 'Johnson' },
    jobs: { title: 'Senior Product Designer' },
  },
  {
    id: 'iv-2',
    title: 'Panel Interview — Final Round',
    interview_type: 'panel',
    round: 3,
    status: 'completed',
    scorecard_submitted: false,
    scheduled_at: daysAgo(1),
    interviewer_id: 'u-2',
    applicants: { first_name: 'James', last_name: 'Carter' },
    jobs: { title: 'Frontend Engineer' },
  },
  {
    id: 'iv-3',
    title: 'Phone Screen',
    interview_type: 'phone',
    round: 1,
    status: 'completed',
    scorecard_submitted: false,
    scheduled_at: daysAgo(5),
    interviewer_id: 'u-3',
    applicants: { first_name: 'Priya', last_name: 'Mehta' },
    jobs: { title: 'Data Analyst' },
  },
];

const DUMMY_PROFILES_MAP: Record<string, { full_name: string }> = {
  'u-1': { full_name: 'Alex Johnson' },
  'u-2': { full_name: 'Maria Chen' },
  'u-3': { full_name: 'Tom Barrett' },
};

const DUMMY_SETTINGS = { feedback_deadline_hours: 48 };

interface Interview {
  id: string;
  title: string;
  interview_type: string;
  round: number;
  status: string;
  scorecard_submitted: boolean;
  scheduled_at: string;
  interviewer_id: string;
  applicants?: { first_name: string; last_name: string } | null;
  jobs?: { title: string } | null;
}

interface Props {
  interviews?: Interview[];
  profilesMap?: Record<string, { full_name: string }>;
  settings?: { feedback_deadline_hours?: number };
  onSubmitScorecard?: (iv: Interview) => void;
  compact?: boolean;
}

export default function InterviewsPendingFeedback({
  interviews = DUMMY_INTERVIEWS,
  profilesMap = DUMMY_PROFILES_MAP,
  settings = DUMMY_SETTINGS,
  onSubmitScorecard,
  compact = false,
}: Props) {
  const feedbackDeadlineHours = settings?.feedback_deadline_hours ?? 48;
  const nowDate = new Date();

  const pending = interviews
    .filter((i) => i.status === 'completed' && !i.scorecard_submitted)
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
  const pendingFeedbackCount = pending.length;

  if (pending.length === 0)
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <div className="text-[13px] font-semibold text-green-600 mb-1">All feedback submitted!</div>
        <div className="text-[12px] text-gray-400">No pending scorecards</div>
      </div>
    );

  return (
    <div className="">
      <div
        className="rounded-2xl px-5 py-3 mb-4 flex items-center justify-between"
        style={{
          background: pendingFeedbackCount > 0 ? '#FEF2F2' : '#F0FDF4',
          border: `1.5px solid ${pendingFeedbackCount > 0 ? '#FCA5A5' : '#BBF7D0'}`,
        }}
      >
        <span
          className="text-[13px] font-bold"
          style={{ color: pendingFeedbackCount > 0 ? '#DC2626' : '#16A34A' }}
        >
          {pendingFeedbackCount > 0
            ? `${pendingFeedbackCount} interviews need feedback`
            : 'All feedback submitted!'}
        </span>
        <span className="text-[12px] font-semibold text-gray-500">
          Deadline: {settings?.feedback_deadline_hours || 48}h policy
        </span>
      </div>
      <div className="space-y-3">
        {pending.map((iv, i) => {
          const completedAt = iv.scheduled_at ? new Date(iv.scheduled_at) : null;
          const deadlineAt = completedAt
            ? new Date(completedAt.getTime() + feedbackDeadlineHours * 3600000)
            : null;
          const isOverdue = deadlineAt != null && nowDate > deadlineAt;
          const hoursLeft = deadlineAt
            ? Math.max(0, Math.round((deadlineAt.getTime() - nowDate.getTime()) / 3600000))
            : 0;
          const daysOverdue =
            isOverdue && deadlineAt
              ? Math.round((nowDate.getTime() - deadlineAt.getTime()) / 86400000)
              : 0;

          const applicant = iv.applicants;
          const name = applicant ? `${applicant.first_name} ${applicant.last_name}` : 'Unknown';
          const [g1 = '#1D4ED8', g2 = '#3B82F6'] = nameToColor(name) ?? [];
          const ini = initials(applicant?.first_name, applicant?.last_name);
          const interviewer = profilesMap[iv.interviewer_id];

          if (compact)
            return (
              <div key={iv.id} className="flex items-center justify-between py-2 px-1">
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-bold text-gray-800 truncate">
                    {name} — {iv.interview_type}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    {iv.jobs?.title} · {interviewer?.full_name}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isOverdue ? (
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
                      style={{ background: '#FEE2E2', color: '#DC2626' }}
                    >
                      <AlertTriangle size={8} /> {daysOverdue}d overdue
                    </span>
                  ) : (
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
                      style={{ background: '#FEF3C7', color: '#D97706' }}
                    >
                      <Clock size={8} /> Due {hoursLeft}h
                    </span>
                  )}
                  <button
                    onClick={() => onSubmitScorecard?.(iv)}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-full text-white"
                    style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
                  >
                    Submit
                  </button>
                </div>
              </div>
            );

          return (
            <div
              key={iv.id}
              className="rounded-2xl p-4"
              style={{
                background: isOverdue ? '#FFF5F5' : '#FFFBEB',
                border: `1.5px solid ${isOverdue ? '#FCA5A5' : '#FDE68A'}`,
                animation: `pipelineFadeUp 0.3s ease ${i * 60}ms both`,
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[12px] font-black shrink-0"
                  style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
                >
                  {ini}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[14px] font-bold text-gray-900">
                        {name} — {iv.title}
                      </div>
                      <div className="text-[12px] text-gray-500">
                        {iv.jobs?.title} · Round {iv.round}
                      </div>
                      <div className="text-[12px] text-gray-400 mt-0.5">
                        Completed:{' '}
                        {completedAt?.toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                      {interviewer && (
                        <div className="text-[12px] text-gray-500 mt-0.5">
                          Interviewer: {interviewer.full_name}
                        </div>
                      )}
                      {deadlineAt && (
                        <div
                          className="text-[11px] mt-0.5"
                          style={{ color: isOverdue ? '#DC2626' : '#D97706' }}
                        >
                          Deadline:{' '}
                          {deadlineAt.toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                          })}{' '}
                          ({feedbackDeadlineHours}h policy)
                        </div>
                      )}
                    </div>
                    {isOverdue ? (
                      <span
                        className="text-[11px] font-black px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0"
                        style={{ background: '#FEE2E2', color: '#DC2626' }}
                      >
                        <AlertTriangle size={10} /> {daysOverdue}d OVERDUE
                      </span>
                    ) : (
                      <span
                        className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0"
                        style={{ background: '#FEF3C7', color: '#D97706' }}
                      >
                        Due in {hoursLeft}h
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <button
                      onClick={() => onSubmitScorecard?.(iv)}
                      className="px-4 py-1.5 rounded-full text-[12px] font-bold text-white transition-all hover:opacity-90"
                      style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
                    >
                      Submit Scorecard
                    </button>
                    <button
                      className="px-3 py-1.5 rounded-full text-[12px] font-semibold text-gray-600 hover:bg-gray-200 transition-all"
                      style={{ border: '1.5px solid #E5E7EB' }}
                    >
                      Send Reminder
                    </button>
                    <button className="px-3 py-1.5 rounded-full text-[12px] font-semibold text-gray-400 hover:bg-gray-100 transition-all">
                      Skip
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
