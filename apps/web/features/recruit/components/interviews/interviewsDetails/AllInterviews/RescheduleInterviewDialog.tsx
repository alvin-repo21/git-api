'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { X, Calendar, Clock, Hourglass } from 'lucide-react';
import type { InterviewScheduleResponse } from '@payezy/contracts';
import {
  DatePicker,
  TimePicker,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@payezy/ui';

import { useDateTimeFormat } from '../../../../hooks/useDateTimeFormat';
import { useRescheduleInterview } from '../../../../hooks/useRescheduleInterview';
import { toScheduledAt } from '../../../../schemas/schedule-interview.schema';

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120];

interface Props {
  open: boolean;
  interview: InterviewScheduleResponse | null;
  onClose: () => void;
  /** Called after a successful reschedule (e.g. to close the detail panel). */
  onRescheduled: () => void;
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 mb-1.5">
        {icon}
        {label}
      </label>
      {children}
    </div>
  );
}

export default function RescheduleInterviewDialog({
  open,
  interview,
  onClose,
  onRescheduled,
}: Props) {
  const { timeFormat } = useDateTimeFormat();
  const mutation = useRescheduleInterview();

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);

  // Pre-fill from the interview's current schedule each time the dialog opens,
  // and clear any prior conflict error so a stale banner doesn't linger.
  useEffect(() => {
    if (!open || !interview) return;
    const d = new Date(interview.scheduledAt);
    setDate(format(d, 'yyyy-MM-dd'));
    setTime(format(d, 'HH:mm'));
    setDurationMinutes(interview.durationMinutes);
    mutation.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, interview]);

  if (!open || !interview) return null;

  // PE-341: the backend returns 409 with a specific message when the candidate or
  // an interviewer already has an overlapping interview. Show it inline.
  const err = mutation.error as { statusCode?: number; message?: string } | null;
  const conflictMessage =
    err && err.statusCode === 409 && typeof err.message === 'string' ? err.message : null;

  const canSubmit = Boolean(date && time) && !mutation.isPending;

  const handleSubmit = () => {
    if (!canSubmit) return;
    mutation.mutate(
      { interviewId: interview.id, body: { scheduledAt: toScheduledAt(date, time), durationMinutes } },
      {
        onSuccess: () => {
          onClose();
          onRescheduled();
        },
      },
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      style={{ background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(2px)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl flex flex-col"
        style={{ width: 420, maxWidth: 'calc(100vw - 32px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-start gap-3 px-6 py-5"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div className="flex-1">
            <div className="text-[15px] font-semibold text-slate-800">Reschedule interview</div>
            <div className="mt-1 text-[13px] text-slate-600 leading-relaxed">
              Pick a new date and time. Connected calendars and meetings will be updated.
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
            style={{ width: 28, height: 28 }}
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {conflictMessage && (
            <div
              className="rounded-[8px] px-3 py-2.5 text-[12px] text-red-700"
              style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}
            >
              {conflictMessage}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date" icon={<Calendar size={11} />}>
              <DatePicker
                className="h-9.5! rounded-xl"
                value={date}
                onChange={(v) => setDate(v ?? '')}
                placeholder="Pick a date"
                disablePast
              />
            </Field>
            <Field label="Start Time" icon={<Clock size={11} />}>
              <TimePicker
                className="h-9.5! rounded-xl"
                value={time}
                onChange={setTime}
                placeholder="Select time"
                timeFormat={timeFormat}
              />
            </Field>
          </div>
          <Field label="Duration" icon={<Hourglass size={11} />}>
            <Select
              value={String(durationMinutes)}
              onValueChange={(v) => setDurationMinutes(Number(v))}
            >
              <SelectTrigger className="h-9.5! w-full rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DURATION_OPTIONS.map((d) => (
                  <SelectItem key={d} value={String(d)}>
                    {d} min
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <div
          className="flex items-center justify-end gap-2 px-6 py-4"
          style={{ borderTop: '1px solid #F1F5F9' }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            className="text-[13px] font-medium text-slate-600 hover:text-slate-800 rounded-[8px] px-4 transition-colors disabled:opacity-60"
            style={{ height: 34 }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="text-[13px] font-semibold text-white rounded-xl px-5 transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{ height: 36, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
          >
            {mutation.isPending ? 'Working…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
