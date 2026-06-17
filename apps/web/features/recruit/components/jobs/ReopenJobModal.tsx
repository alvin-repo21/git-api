'use client';

import { useEffect, useState } from 'react';
import { Loader2, X, Users, Target, Briefcase, Lock } from 'lucide-react';
import type { JobPosting } from '../../types';
import { deptGradient } from '../../lib/format';

interface Props {
  open: boolean;
  job: JobPosting | null;
  isPending: boolean;
  onConfirm: (headcount: number) => void;
  onClose: () => void;
}

const JOB_TYPE_LABELS: Record<JobPosting['type'], string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  TEMPORARY: 'Temporary',
  INTERNSHIP: 'Internship',
};

type Scenario = 'optional' | 'mandatory-equal' | 'mandatory-exceeded';

function getScenario(headcount: number, hiredCount: number): Scenario {
  if (headcount > hiredCount) return 'optional';
  if (headcount === hiredCount) return 'mandatory-equal';
  return 'mandatory-exceeded';
}

const SCENARIO_MESSAGE: Record<Scenario, { text: string; style: 'info' | 'warning' }> = {
  optional: {
    text: 'This job can be reopened. Updating the headcount is optional because the current headcount is greater than the hired count.',
    style: 'info',
  },
  'mandatory-equal': {
    text: 'This job has reached its hiring target. To reopen the job, you must increase the headcount above the current hired count.',
    style: 'warning',
  },
  'mandatory-exceeded': {
    text: 'The hired count exceeds the current headcount. To reopen the job, you must update the headcount to a value greater than the hired count.',
    style: 'warning',
  },
};

function validate(value: string, scenario: Scenario, hiredCount: number): string {
  const trimmed = value.trim();
  if (!trimmed) return 'Please enter a valid headcount.';
  const num = Number(trimmed);
  if (!Number.isInteger(num) || num < 1) return 'Please enter a valid headcount.';
  if (scenario !== 'optional' && num <= hiredCount) {
    return 'Headcount must be greater than the current hired count to reopen this job.';
  }
  return '';
}

export function ReopenJobModal({ open, job, isPending, onConfirm, onClose }: Props) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setValue('');
      setError('');
    } else if (job) {
      setValue(String(job.headcount ?? 0));
    }
  }, [open, job]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !job) return null;

  const headcount = job.headcount ?? 0;
  const hiredCount = job.hiredCount ?? 0;
  const scenario = getScenario(headcount, hiredCount);
  const msg = SCENARIO_MESSAGE[scenario];
  const isMandatory = scenario !== 'optional';

  const [g1, g2] = deptGradient(job.department ?? job.title);

  function handleBlur() {
    setError(validate(value, scenario, hiredCount));
  }

  function handleSubmit() {
    const err = validate(value, scenario, hiredCount);
    if (err) { setError(err); return; }
    onConfirm(Number(value));
  }

  const canSubmit = !isPending && !validate(value, scenario, hiredCount);

  return (
    <>
      <div
        className="fixed inset-0 z-60 h-full"
        style={{ background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(3px)' }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-60 flex items-center justify-center">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reopen-modal-title"
          className="relative bg-white rounded-2xl shadow-2xl w-115 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* ── Header ───────────────────────────────────────────────────── */}
          <div
            className="relative px-6 pt-6 pb-5"
            style={{ background: 'white', borderBottom: '1px solid #F1F5F9' }}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg transition-colors hover:bg-gray-100"
              style={{ background: '#F3F4F6', color: '#6B7280' }}
            >
              <X size={14} />
            </button>

            {/* Title + subtitle */}
            <p id="reopen-modal-title" className="text-[16px] font-bold text-gray-900 leading-tight">
              Reopen job
            </p>
            <p className="text-[12px] text-gray-400 mt-0.5">
              Update headcount and reactivate this role
            </p>

            {/* Job chip */}
            <div
              className="flex items-center justify-between gap-3 mt-4 px-3 py-2 rounded-xl w-full"
              style={{ border: '1px solid #E5E7EB' }}
            >
              {/* Left: icon + title + type */}
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                  style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
                >
                  <Briefcase size={12} color="white" />
                </div>
                <span className="text-[12px] font-semibold text-gray-900 truncate">
                  {job.title}
                </span>
                <span className="text-[12px] text-gray-400 shrink-0">
                  · {JOB_TYPE_LABELS[job.type]}
                </span>
              </div>

              {/* Right: status badge */}
              <span
                className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                style={{ background: '#FEE2E2', color: '#B91C1C' }}
              >
                <Lock size={9} />
                Closed
              </span>
            </div>
          </div>

          <div className="px-6 py-5 space-y-4">

            {/* ── Headcount stats ──────────────────────────────────────── */}
            <div className="grid grid-cols-2 gap-3">
              <div
                className="rounded-xl p-4 flex items-center gap-3"
                style={{ background: '#F8FAFC', border: '1px solid #F1F5F9' }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: '#EEF2FF' }}
                >
                  <Target size={16} color="#6366F1" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-medium">Current headcount</p>
                  <p className="text-[20px] font-bold text-gray-900 leading-none mt-0.5">{headcount}</p>
                </div>
              </div>
              <div
                className="rounded-xl p-4 flex items-center gap-3"
                style={{ background: '#F8FAFC', border: '1px solid #F1F5F9' }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: '#F0FDF4' }}
                >
                  <Users size={16} color="#16A34A" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-medium">Hired count</p>
                  <p className="text-[20px] font-bold text-gray-900 leading-none mt-0.5">{hiredCount}</p>
                </div>
              </div>
            </div>

            {/* ── Scenario message ─────────────────────────────────────── */}
            <div
              className="rounded-xl px-4 py-3 text-[12px] leading-relaxed"
              style={
                msg.style === 'info'
                  ? { background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE' }
                  : { background: '#FFFBEB', color: '#92400E', border: '1px solid #FDE68A' }
              }
            >
              {msg.text}
            </div>

            {/* ── New headcount input ───────────────────────────────────── */}
            <div>
              <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">
                New Headcount
                {isMandatory && <span className="text-red-500 ml-0.5">*</span>}
              </label>
              <input
                type="number"
                min={1}
                value={value}
                onChange={(e) => { setValue(e.target.value); setError(''); }}
                onBlur={handleBlur}
                placeholder="Enter headcount"
                className="w-full rounded-xl px-3 py-2.5 text-[13px] text-gray-700 outline-none transition-colors"
                style={{
                  border: error ? '1px solid #F87171' : '1px solid #E2E8F0',
                  background: 'white',
                }}
              />
              {error && <p className="mt-1.5 text-[11px] text-red-500">{error}</p>}
            </div>

            {/* ── Buttons ──────────────────────────────────────────────── */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="flex-1 inline-flex items-center justify-center gap-1.5 text-[13px] font-bold text-white rounded-xl py-2.5 disabled:opacity-60 transition-opacity"
                style={{ background: '#6366F1' }}
              >
                {isPending && <Loader2 size={13} className="animate-spin" />}
                Reopen Job
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="flex-1 text-[13px] font-medium text-gray-600 rounded-xl py-2.5 border border-gray-200 hover:bg-gray-50 disabled:opacity-60 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
