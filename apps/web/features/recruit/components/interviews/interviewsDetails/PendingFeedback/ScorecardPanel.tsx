'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Star, ChevronUp, ChevronDown } from 'lucide-react';
import { useUiStore } from '@/features/recruit/stores/uiStore';
import { useAuthStore } from '@/features/recruit/stores/authStore';
import {
  getScorecardTemplate,
  SubmitScorecardSchema,
  type InterviewType,
  type ScorecardSectionDefinition,
  type SubmitScorecard,
} from '@payezy/contracts';
import { submitScorecard } from '@/features/recruit/api/interviews';

type RecommendationValue = SubmitScorecard['recommendation'];
import { formatInterviewDate, formatInterviewTime, INTERVIEW_TYPE_LABELS } from './interviewUtils';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';

interface Interview {
  id: string;
  title: string;
  interview_type: string;
  scheduled_at: string;
  applicants?: { first_name: string; last_name: string } | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  interview: Interview | null;
  onSubmitted?: (id: string) => void;
}

const RECOMMENDATIONS: { value: RecommendationValue; label: string }[] = [
  { value: 'STRONG_HIRE', label: 'Strong Hire' },
  { value: 'HIRE', label: 'Hire' },
  { value: 'NEUTRAL', label: 'Neutral' },
  { value: 'NO_HIRE', label: 'No Hire' },
  { value: 'STRONG_NO_HIRE', label: 'Strong No Hire' },
];

const RECOMMENDATION_STYLES: Record<RecommendationValue, { color: string }> = {
  STRONG_HIRE: { color: '#16A34A' },
  HIRE: { color: '#059669' },
  NEUTRAL: { color: '#6B7280' },
  NO_HIRE: { color: '#DC2626' },
  STRONG_NO_HIRE: { color: '#991B1B' },
};

const SUGGESTED_QUESTIONS: { id: string; question: string }[] = [
  { id: 'q1', question: 'Tell me about yourself and what brings you to this role.' },
  { id: 'q2', question: 'Describe a challenging project you led. What was the outcome?' },
  { id: 'q3', question: 'How do you handle disagreements with team members?' },
  { id: 'q4', question: 'Where do you see yourself in 3 years?' },
  { id: 'q5', question: 'Walk me through how you would design a scalable REST API.' },
  { id: 'q6', question: 'What is your approach to prioritising competing deadlines?' },
  { id: 'q7', question: 'Tell me about a time you failed and what you learned.' },
  { id: 'q8', question: 'How do you stay current with industry trends and developments?' },
];

function StarRating({
  value,
  onChange,
  readOnly = false,
  size = 18,
  label,
}: {
  value: number;
  onChange?: (v: number) => void;
  readOnly?: boolean;
  size?: number;
  label?: string;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(star)}
          aria-label={label ? `${label} ${star} star${star === 1 ? '' : 's'}` : undefined}
          className={
            readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110 transition-transform'
          }
        >
          <Star
            size={size}
            fill={star <= value ? '#F59E0B' : 'none'}
            stroke={star <= value ? '#F59E0B' : '#D1D5DB'}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}

function CriterionRow({
  criterion,
  score,
  notes,
  onScoreChange,
  onNotesChange,
}: {
  criterion: ScorecardSectionDefinition;
  score: number;
  notes: string;
  onScoreChange: (v: number) => void;
  onNotesChange: (v: string) => void;
}) {
  return (
    <div className="py-4 border-b border-gray-200">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div className="flex-1">
          <div className="text-[13px] font-bold text-gray-800">
            {criterion.label}
            {criterion.required && (
              <span
                className="ml-0.5"
                style={{ color: '#DC2626' }}
                role="img"
                aria-label="required"
              >
                *
              </span>
            )}
            <span className="ml-2 text-[10px] font-semibold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
              {criterion.weight}%
            </span>
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5">
            Clarity, articulation, and active listening
          </div>
        </div>

        <div className="flex items-center gap-1">
          <StarRating value={score} onChange={onScoreChange} size={20} label={criterion.label} />
        </div>
      </div>
      <textarea
        value={notes}
        onChange={(e) => onNotesChange(e.target.value)}
        placeholder={`Notes on ${criterion.label.toLowerCase()}…`}
        rows={2}
        className="w-full px-2.5 py-1.5 rounded-[8px] text-[12px] outline-none bg-gray-50 resize-none"
        style={{ border: '1.5px solid #E5E7EB', color: '#374151' }}
      />
    </div>
  );
}

export default function ScorecardPanel({ open, onClose, interview, onSubmitted }: Props) {
  const addToast = useUiStore((s) => s.addToast);
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const { formatTime } = useDateTimeFormat();

  const [criteriaScores, setCriteriaScores] = useState<Record<string, number>>({});
  const [criteriaNotes, setCriteriaNotes] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [recommendation, setRecommendation] = useState<RecommendationValue | ''>('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [questionsOpen, setQuestionsOpen] = useState(false);

  const mutation = useMutation({
    mutationFn: (payload: SubmitScorecard) =>
      submitScorecard(tenantId ?? '', interview?.id ?? '', payload),
    onSuccess: () => {
      // PE-220: refetch every list/counter that depends on scorecard state
      // so the row leaves Pending Feedback (and the dashboard counter ticks
      // down) without requiring a manual page refresh.
      void queryClient.invalidateQueries({ queryKey: ['interview-actions'] });
      void queryClient.invalidateQueries({ queryKey: ['interview-overview'] });
      void queryClient.invalidateQueries({ queryKey: ['interview-schedule'] });
      void queryClient.invalidateQueries({ queryKey: ['all-interviews'] });
      void queryClient.invalidateQueries({ queryKey: ['interviews'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });

      addToast({
        type: 'success',
        title: 'Scorecard submitted',
        ...(interview?.applicants
          ? {
              description: `${interview.applicants.first_name} ${interview.applicants.last_name} · ${interview.title}`,
            }
          : {}),
      });
      onSubmitted?.(interview?.id ?? '');
      onClose();
    },
    onError: () => {
      addToast({ type: 'error', title: 'Failed to submit scorecard' });
    },
  });

  if (!open || !interview) return null;

  // `?? []` guards an unknown/mis-cased interview_type: getScorecardTemplate does a
  // bare map lookup and returns undefined for non-enum keys, which would crash the
  // criteria .filter/.map below.
  const criteria =
    getScorecardTemplate(interview.interview_type.toUpperCase() as InterviewType) ?? [];
  const questions = SUGGESTED_QUESTIONS;

  const weightedAverage = (() => {
    const scored = criteria.filter((c) => (criteriaScores[c.key] ?? 0) > 0);
    if (scored.length === 0) return 0;
    const totalWeight = scored.reduce((s, c) => s + c.weight, 0);
    const weightedSum = scored.reduce((s, c) => s + (criteriaScores[c.key] ?? 0) * c.weight, 0);
    return parseFloat((weightedSum / totalWeight).toFixed(1));
  })();

  const overallRating = Math.max(1, Math.min(5, Math.round(weightedAverage) || 1));

  function handleSubmit() {
    if (!recommendation) {
      addToast({ type: 'error', title: 'Recommendation is required' });
      return;
    }

    // PE-377: the backend rejects (422 MISSING_REQUIRED_SECTIONS) unless every
    // required template section carries a rating. Enforce + name them here so the
    // interviewer sees exactly what to complete instead of a generic failure.
    const missingRequired = criteria.filter(
      (c) => c.required && !((criteriaScores[c.key] ?? 0) >= 1),
    );
    if (missingRequired.length > 0) {
      addToast({
        type: 'error',
        title: `Please rate: ${missingRequired.map((c) => c.label).join(', ')}`,
      });
      return;
    }

    const sections: Record<string, { rating?: number; notes?: string }> = {};
    criteria.forEach((c) => {
      const rating = criteriaScores[c.key];
      const note = criteriaNotes[c.key];
      if (rating || note) {
        sections[c.key] = {
          ...(rating ? { rating } : {}),
          ...(note ? { notes: note } : {}),
        };
      }
    });

    const payload = {
      overallRating,
      recommendation,
      ...(Object.keys(sections).length > 0 ? { sections } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };

    const result = SubmitScorecardSchema.safeParse(payload);
    if (!result.success) {
      const issue = result.error.issues[0];
      const path = issue?.path ?? [];
      const criterionKey = path[0] === 'sections' && typeof path[1] === 'string' ? path[1] : null;
      const label = criterionKey
        ? (criteria.find((c) => c.key === criterionKey)?.label ?? null)
        : null;
      const title = label
        ? `${label} notes must contain at least one letter or number`
        : (issue?.message ?? 'Please review your input');
      addToast({ type: 'error', title });
      return;
    }

    mutation.mutate(result.data);
  }

  const applicant = interview.applicants;
  const name = applicant ? `${applicant.first_name} ${applicant.last_name}` : 'Unknown';

  return (
    <>
      <div className="fixed inset-0 z-60 h-full bg-black/20" onClick={onClose} />
      <div
        className="fixed right-0 top-0 bottom-0 z-60 flex flex-col shadow-2xl overflow-hidden"
        style={{
          width: 520,
          background: 'white',
          animation: 'slideInRight 0.3s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 shrink-0"
          style={{ borderBottom: '1.5px solid #F1F5F9' }}
        >
          <div>
            <div className="text-[15px] font-black text-gray-900">Submit Scorecard</div>
            <div className="text-[12px] text-gray-500 mt-0.5">
              {name} · {interview.title} · {formatInterviewDate(interview.scheduled_at)} at{' '}
              {formatInterviewTime(interview.scheduled_at, formatTime)}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <X size={16} style={{ color: '#9CA3AF' }} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <div className="mb-3">
            <div className="text-[11px] font-black text-gray-500 uppercase tracking-wide mb-0.5">
              Template
            </div>
            <div className="text-[13px] font-semibold text-gray-700">
              {(INTERVIEW_TYPE_LABELS as Record<string, string>)[
                interview.interview_type.toLowerCase()
              ] ?? interview.interview_type}{' '}
              Interview
            </div>
          </div>
          {/* Criteria */}
          {criteria.length > 0 && (
            <div>
              <div className="text-[12px] font-black text-gray-700 uppercase tracking-wide mb-2">
                Score Each Criterion
              </div>
              {criteria.map((c) => (
                <CriterionRow
                  key={c.key}
                  criterion={c}
                  score={criteriaScores[c.key] ?? 0}
                  notes={criteriaNotes[c.key] ?? ''}
                  onScoreChange={(v) => setCriteriaScores((prev) => ({ ...prev, [c.key]: v }))}
                  onNotesChange={(v) => setCriteriaNotes((prev) => ({ ...prev, [c.key]: v }))}
                />
              ))}
            </div>
          )}

          {/* Overall rating */}
          <div
            className="rounded-[14px] p-4 flex items-center gap-4"
            style={{ background: '#F9FAFB', border: '1px solid #F1F5F9' }}
          >
            <div>
              <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide mb-1">
                Overall Rating
              </div>
              <div className="flex items-center gap-2">
                <StarRating value={overallRating} readOnly size={20} />
                <span className="text-[15px] font-black text-gray-900">{weightedAverage} / 5</span>
                {criteria.length > 0 && (
                  <span className="text-[11px] text-gray-400">weighted avg</span>
                )}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Overall impression, key observations…"
              rows={4}
              className="w-full px-3 py-2.5 rounded-[10px] text-[13px] resize-none outline-none"
              style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit', color: '#374151' }}
            />
          </div>

          {/* Recommendation */}
          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-2">
              Recommendation <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {RECOMMENDATIONS.map((r) => {
                const style = RECOMMENDATION_STYLES[r.value];
                const selected = recommendation === r.value;
                return (
                  <button
                    key={r.value}
                    onClick={() => setRecommendation(r.value)}
                    className="px-3 py-1.5 rounded-full text-[12px] font-bold transition-all"
                    style={{
                      background: selected ? style.color : '#F9FAFB',
                      color: selected ? 'white' : style.color,
                      border: `2px solid ${selected ? style.color : '#E5E7EB'}`,
                    }}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="w-4 h-4 rounded"
              style={{ accentColor: '#1D4ED8' }}
            />
            <span className="text-[13px] text-gray-600">Make this review private (admin-only)</span>
          </label>

          {questions.length > 0 && (
            <div className="rounded-[12px] overflow-hidden" style={{ border: '1px solid #F1F5F9' }}>
              <button
                onClick={() => setQuestionsOpen((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
              >
                <span className="text-[12px] font-semibold text-gray-700">
                  {questionsOpen ? 'Hide' : 'Show'} suggested questions ({questions.length})
                </span>
                {questionsOpen ? (
                  <ChevronUp size={14} style={{ color: '#9CA3AF' }} />
                ) : (
                  <ChevronDown size={14} style={{ color: '#9CA3AF' }} />
                )}
              </button>
              {questionsOpen && (
                <div className="px-4 pb-3 space-y-2">
                  {questions.map((q, i) => (
                    <div key={q.id} className="flex gap-2 text-[12px]">
                      <span className="text-gray-400 font-semibold shrink-0">{i + 1}.</span>
                      <span className="text-gray-600">{q.question}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="shrink-0 px-5 py-4 flex items-center justify-between"
          style={{ borderTop: '1.5px solid #F1F5F9' }}
        >
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-full text-[13px] font-bold text-gray-600 hover:bg-gray-100 transition-all"
            style={{ border: '1.5px solid #E5E7EB' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={mutation.isPending || !recommendation}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
          >
            {mutation.isPending && (
              <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="opacity-25"
                />
                <path fill="currentColor" className="opacity-75" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            )}
            {mutation.isPending ? 'Submitting…' : 'Submit Scorecard'}
          </button>
        </div>
      </div>
    </>
  );
}
