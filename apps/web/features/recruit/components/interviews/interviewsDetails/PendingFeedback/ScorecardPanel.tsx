'use client';

import { useState } from 'react';
import { X, Star } from 'lucide-react';
import { useUiStore } from '@/features/recruit/stores/uiStore';
import { useAuthStore } from '@/features/recruit/stores/authStore';
import {
  SCORECARD_TEMPLATES,
  submitScorecard,
  type RecommendationValue,
  type ScorecardSectionDefinition,
} from '@/features/recruit/api/interviews';
import { formatInterviewDate, formatInterviewTime } from './interviewUtils';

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

function StarRating({
  value,
  onChange,
  readOnly = false,
  size = 18,
}: {
  value: number;
  onChange?: (v: number) => void;
  readOnly?: boolean;
  size?: number;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(star)}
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
            <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-400">
              {criterion.weight}%
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <StarRating value={score} onChange={onScoreChange} size={20} />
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

  const [criteriaScores, setCriteriaScores] = useState<Record<string, number>>({});
  const [criteriaNotes, setCriteriaNotes] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [recommendation, setRecommendation] = useState<RecommendationValue | ''>('');
  const [saving, setSaving] = useState(false);

  if (!open || !interview) return null;

  const criteria = SCORECARD_TEMPLATES[interview.interview_type.toUpperCase()] ?? [];

  const weightedAverage = (() => {
    const scored = criteria.filter((c) => (criteriaScores[c.key] ?? 0) > 0);
    if (scored.length === 0) return 0;
    const totalWeight = scored.reduce((s, c) => s + c.weight, 0);
    const weightedSum = scored.reduce((s, c) => s + (criteriaScores[c.key] ?? 0) * c.weight, 0);
    return parseFloat((weightedSum / totalWeight).toFixed(1));
  })();

  const overallRating = Math.max(1, Math.min(5, Math.round(weightedAverage) || 1));

  async function handleSubmit() {
    if (!interview || !recommendation) {
      if (!recommendation) addToast({ type: 'error', title: 'Recommendation is required' });
      return;
    }
    if (!tenantId) return;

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

    setSaving(true);
    try {
      await submitScorecard(tenantId, interview.id, {
        overallRating,
        recommendation,
        ...(Object.keys(sections).length > 0 ? { sections } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
      addToast({
        type: 'success',
        title: 'Scorecard submitted',
        description: `${interview.applicants?.first_name} ${interview.applicants?.last_name} · ${interview.title}`,
      });
      onSubmitted?.(interview.id);
      onClose();
    } catch {
      addToast({ type: 'error', title: 'Failed to submit scorecard' });
    } finally {
      setSaving(false);
    }
  }

  const applicant = interview.applicants;
  const name = applicant ? `${applicant.first_name} ${applicant.last_name}` : 'Unknown';

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/20" onClick={onClose} />
      <div
        className="fixed right-0 top-0 bottom-0 z-50 flex flex-col shadow-2xl overflow-hidden"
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
              {formatInterviewTime(interview.scheduled_at)}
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
          {/* Criteria */}
          {criteria.length > 0 && (
            <div>
              <div className="text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1">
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
            disabled={saving || !recommendation}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
          >
            {saving && (
              <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                <path fill="currentColor" className="opacity-75" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            )}
            {saving ? 'Submitting…' : 'Submit Scorecard'}
          </button>
        </div>
      </div>
    </>
  );
}
