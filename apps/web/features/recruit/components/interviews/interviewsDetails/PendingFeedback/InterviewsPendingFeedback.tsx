'use client';

import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { nameToColor, initials } from './interviewUtils';
import { Button } from '@payezy/ui';
import ScorecardPanel from './ScorecardPanel';
import { useInterviewDashboardActions } from '@/features/recruit/hooks/useInterviewDashboardActions';
import { sendReminder } from '@/features/recruit/api/interviews';
import type { PendingFeedbackItem } from '@/features/recruit/api/interviews';
import { useAuthStore } from '@/features/recruit/stores/authStore';
import { useUiStore } from '@/features/recruit/stores/uiStore';

interface Interview {
  id: string;
  scorecardId: string;
  interviewerId: string;
  interviewerName: string;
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

function mapToInterview(item: PendingFeedbackItem): Interview {
  return {
    id: item.interviewId,
    scorecardId: item.scorecardId,
    interviewerId: item.interviewerId,
    interviewerName: item.interviewerName,
    title: `${item.interviewType.charAt(0) + item.interviewType.slice(1).toLowerCase()} Interview`,
    interview_type: item.interviewType.toLowerCase(),
    round: 1,
    status: 'completed',
    scorecard_submitted: false,
    scheduled_at: item.scheduledAt,
    interviewer_id: item.interviewerId,
    applicants: { first_name: item.candidateFirstName, last_name: item.candidateLastName },
    jobs: { title: item.jobTitle },
  };
}

const FEEDBACK_DEADLINE_HOURS = 48;

export default function InterviewsPendingFeedback() {
  const { data, isLoading, isError } = useInterviewDashboardActions();
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const addToast = useUiStore((s) => s.addToast);

  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [pendingReminderId, setPendingReminderId] = useState<string | null>(null);
  const [reminderCooldowns, setReminderCooldowns] = useState<Record<string, string>>({});

  const reminderMutation = useMutation({
    mutationFn: (interviewId: string) => {
      if (!tenantId) throw new Error('No active tenant');
      return sendReminder(tenantId, interviewId);
    },
    onMutate: (interviewId) => setPendingReminderId(interviewId),
    onSuccess: (result, interviewId) => {
      setReminderCooldowns((prev) => ({ ...prev, [interviewId]: result.nextReminderAllowedAt }));
      addToast({ type: 'success', title: `Reminder sent to ${result.sentToCount} interviewer${result.sentToCount !== 1 ? 's' : ''}` });
    },
    onError: () => {
      addToast({ type: 'error', title: 'Failed to send reminder' });
    },
    onSettled: () => setPendingReminderId(null),
  });

  useEffect(() => {
    const timers = Object.entries(reminderCooldowns).map(([id, until]) => {
      const ms = new Date(until).getTime() - Date.now();
      if (ms <= 0) return null;
      return setTimeout(() => {
        setReminderCooldowns((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }, ms);
    });
    return () => timers.forEach((t) => t !== null && clearTimeout(t));
  }, [reminderCooldowns]);

  const openScorecard = (iv: Interview) => {
    setSelectedInterview(iv);
    setScorecardOpen(true);
  };

  const closeScorecard = () => {
    setScorecardOpen(false);
    setSelectedInterview(null);
  };

  if (isLoading)
    return (
      <div className="flex items-center justify-center py-10">
        <div className="w-5 h-5 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );

  if (isError)
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <div className="text-[13px] font-semibold text-red-500 mb-1">Failed to load feedback</div>
        <div className="text-[12px] text-gray-400">Please refresh and try again</div>
      </div>
    );

  const pending = (data?.pendingFeedback ?? []).map(mapToInterview);
  const pendingFeedbackCount = pending.length;
  const nowDate = new Date();

  if (pendingFeedbackCount === 0)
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
          background: '#FEF2F2',
          border: '1.5px solid #FCA5A5',
        }}
      >
        <span className="text-[13px] font-bold" style={{ color: '#DC2626' }}>
          {pendingFeedbackCount} interviews need feedback
        </span>
        <span className="text-[12px] font-semibold text-gray-500">
          Deadline: {FEEDBACK_DEADLINE_HOURS}h policy
        </span>
      </div>

      <div className="space-y-3">
        {pending.map((iv: Interview, i: number) => {
          const scheduledAt = iv.scheduled_at ? new Date(iv.scheduled_at) : null;
          const deadlineAt = scheduledAt
            ? new Date(scheduledAt.getTime() + FEEDBACK_DEADLINE_HOURS * 3600000)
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

          return (
            <div
              key={iv.scorecardId}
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
                      <div className="text-[12px] text-gray-500">{iv.jobs?.title}</div>
                      <div className="text-[12px] text-gray-600 font-semibold mt-0.5">
                        Feedback from: {iv.interviewerName}
                      </div>
                      <div className="text-[12px] text-gray-400 mt-0.5">
                        Completed:{' '}
                        {scheduledAt?.toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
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
                          ({FEEDBACK_DEADLINE_HOURS}h policy)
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
                    <Button
                      className="h-7.5 rounded-full text-[12px] transition-all hover:opacity-90"
                      onClick={() => openScorecard(iv)}
                    >
                      Submit Scorecard
                    </Button>
                    <Button
                      variant="outline"
                      className="h-7.5 rounded-full text-[12px] font-semibold text-gray-600 hover:bg-gray-200 transition-all"
                      disabled={
                        pendingReminderId === iv.id ||
                        (reminderCooldowns[iv.id] != null && new Date() < new Date(reminderCooldowns[iv.id]!))
                      }
                      onClick={() => reminderMutation.mutate(iv.id)}
                    >
                      {pendingReminderId === iv.id ? 'Sending…' : 'Send Reminder'}
                    </Button>
                    <Button
                      variant="ghost"
                      className="h-7.5 rounded-full text-[12px] font-semibold text-gray-400 hover:bg-gray-100 transition-all"
                    >
                      Skip
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ScorecardPanel
        open={scorecardOpen}
        onClose={closeScorecard}
        interview={selectedInterview}
        onSubmitted={closeScorecard}
      />
    </div>
  );
}
