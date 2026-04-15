'use client';

import { useState } from 'react';
import { X, Star, ChevronDown, ChevronUp } from 'lucide-react';
import { RECOMMENDATION_STYLES, formatInterviewDate, formatInterviewTime } from './interviewUtils';
import { useUiStore } from '@/features/recruit/stores/uiStore';

const RECOMMENDATIONS = [
  { value: 'strong_yes', label: 'Strong Yes' },
  { value: 'yes', label: 'Yes' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'no', label: 'No' },
  { value: 'strong_no', label: 'Strong No' },
];

const DUMMY_TEMPLATE = {
  name: 'Standard Technical Template',
  criteria: [
    { name: 'Technical Skills', weight: 40 },
    { name: 'Problem Solving', weight: 30 },
    { name: 'Communication', weight: 20 },
    { name: 'Culture Fit', weight: 10 },
  ],
};

const DUMMY_QUESTIONS = [
  { id: 'q-1', question: 'Describe a challenging technical problem you solved recently.' },
  { id: 'q-2', question: 'How do you approach code reviews and ensure quality?' },
  { id: 'q-3', question: 'Walk me through your experience with system design.' },
  { id: 'q-4', question: 'How do you handle tight deadlines and competing priorities?' },
];

function StarRating({ value, onChange, readOnly = false, size = 18 }) {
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

function CriterionRow({ criterion, score, notes, onScoreChange, onNotesChange }) {
  return (
    <div className="py-4 border-b border-gray-200">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div className="flex-1">
          <div className="text-[13px] font-bold text-gray-800">
            {criterion.name}
            {criterion.weight && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-400">
                {criterion.weight}%
              </span>
            )}
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Alignment with company values and team dynamics
          </p>
        </div>
        <div className="flex items-center gap-1">
          <StarRating value={score} onChange={onScoreChange} size={20} />
        </div>
      </div>
      <textarea
        type="text"
        value={notes}
        onChange={(e) => onNotesChange(e.target.value)}
        placeholder={`Notes on ${criterion.name.toLowerCase()}…`}
        className="w-full px-2.5 py-1.5 rounded-[8px] text-[12px] outline-none bg-gray-50"
        style={{ border: '1.5px solid #E5E7EB', color: '#374151' }}
      />
    </div>
  );
}

export default function ScorecardPanel({ open, onClose, interview, onSubmitted }) {
  const addToast = useUiStore((s) => s.addToast);

  const [criteriaScores, setCriteriaScores] = useState({});
  const [criteriaNotes, setCriteriaNotes] = useState({});
  const [strengths, setStrengths] = useState('');
  const [concerns, setConcerns] = useState('');
  const [feedback, setFeedback] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!open || !interview) return null;

  const criteria = DUMMY_TEMPLATE.criteria;

  const weightedAverage = (() => {
    const totalWeight = criteria.reduce((s, c) => s + (c.weight || 0), 0);
    if (totalWeight === 0) {
      const scored = criteria.filter((c) => criteriaScores[c.name] > 0);
      if (scored.length === 0) return '0.0';
      return (scored.reduce((s, c) => s + criteriaScores[c.name], 0) / scored.length).toFixed(1);
    }
    const weightedSum = criteria.reduce(
      (s, c) => s + (criteriaScores[c.name] || 0) * (c.weight || 0),
      0,
    );
    return (weightedSum / totalWeight).toFixed(1);
  })();

  const overallRating = Math.max(1, Math.min(5, Math.round(parseFloat(weightedAverage) || 1)));

  async function handleSubmit() {
    if (!feedback.trim()) {
      addToast({ type: 'error', title: 'Overall feedback is required' });
      return;
    }
    if (!recommendation) {
      addToast({ type: 'error', title: 'Recommendation is required' });
      return;
    }

    setSaving(true);
    // Simulated submission — replace with apiClient call when endpoint is ready
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);

    addToast({
      type: 'success',
      title: 'Scorecard submitted',
      description: `${interview.applicants?.first_name} ${interview.applicants?.last_name} · ${interview.title}`,
    });
    onSubmitted?.(interview.id);
    onClose();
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
          {/* Template */}
          <div className="items-center gap-2">
            <p className="text-[11px] font-black text-gray-400 uppercase tracking-wide">Template</p>
            <p className="text-[13px] font-semibold text-gray-700 mt-.5">{DUMMY_TEMPLATE.name}</p>
          </div>

          {/* Criteria */}
          <div>
            <div className="text-[12px] font-black text-gray-700 uppercase tracking-wide mb-2">
              Score Each Criterion
            </div>
            {criteria.map((c) => (
              <CriterionRow
                key={c.name}
                criterion={c}
                score={criteriaScores[c.name] || 0}
                notes={criteriaNotes[c.name] || ''}
                onScoreChange={(v) => setCriteriaScores((prev) => ({ ...prev, [c.name]: v }))}
                onNotesChange={(v) => setCriteriaNotes((prev) => ({ ...prev, [c.name]: v }))}
              />
            ))}
          </div>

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
                <span className="text-[11px] text-gray-400">weighted avg</span>
              </div>
            </div>
          </div>

          {/* Strengths */}
          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
              Strengths
            </label>
            <textarea
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              placeholder="Key strengths observed…"
              rows={3}
              className="w-full px-3 py-2.5 rounded-[10px] text-[13px] resize-none outline-none"
              style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit', color: '#374151' }}
            />
          </div>

          {/* Concerns */}
          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
              Concerns
            </label>
            <textarea
              value={concerns}
              onChange={(e) => setConcerns(e.target.value)}
              placeholder="Areas of concern or questions to follow up…"
              rows={2}
              className="w-full px-3 py-2.5 rounded-[10px] text-[13px] resize-none outline-none"
              style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit', color: '#374151' }}
            />
          </div>

          {/* Overall feedback */}
          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
              Overall Feedback <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Summarise your overall impression of the candidate…"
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

          {/* Private toggle */}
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

          {/* Suggested questions */}
          <div className="rounded-[12px] overflow-hidden" style={{ border: '1px solid #F1F5F9' }}>
            <button
              onClick={() => setQuestionsOpen((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
            >
              <span className="text-[12px] font-semibold text-gray-700">
                {questionsOpen ? 'Hide' : 'Show'} suggested questions ({DUMMY_QUESTIONS.length})
              </span>
              {questionsOpen ? (
                <ChevronUp size={14} style={{ color: '#9CA3AF' }} />
              ) : (
                <ChevronDown size={14} style={{ color: '#9CA3AF' }} />
              )}
            </button>
            {questionsOpen && (
              <div className="px-4 pb-3 space-y-2">
                {DUMMY_QUESTIONS.map((q, i) => (
                  <div key={q.id} className="flex gap-2 text-[12px]">
                    <span className="text-gray-400 font-semibold flex-shrink-0">{i + 1}.</span>
                    <span className="text-gray-600">{q.question}</span>
                  </div>
                ))}
              </div>
            )}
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
            disabled={saving || !feedback.trim() || !recommendation}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
          >
            {saving && (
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
            {saving ? 'Submitting…' : 'Submit Scorecard'}
          </button>
        </div>
      </div>
    </>
  );
}
