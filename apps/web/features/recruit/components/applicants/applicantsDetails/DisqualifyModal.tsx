'use client';

import { Ban, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { z } from 'zod';
import { Switch } from '@payezy/ui';

// DisqualifyReasonSchema not exported from contracts v0.0.15 — defined locally
const DisqualifyReasonSchema = z.enum([
  'BETTER_FIT_FOUND', 'UNDERQUALIFIED', 'OVERQUALIFIED', 'POSITION_FILLED',
  'SALARY_MISMATCH', 'FAILED_ASSESSMENT', 'POOR_CULTURE_FIT',
  'UNRESPONSIVE', 'WITHDREW_INTEREST', 'OTHER',
]);
type DisqualifyReason = z.infer<typeof DisqualifyReasonSchema>;

const REASON_LABELS: Record<DisqualifyReason, string> = {
  BETTER_FIT_FOUND:  'Better fit found',
  UNDERQUALIFIED:    'Underqualified',
  OVERQUALIFIED:     'Overqualified',
  POSITION_FILLED:   'Position filled',
  SALARY_MISMATCH:   'Salary expectations too high',
  FAILED_ASSESSMENT: 'Failed assessment',
  POOR_CULTURE_FIT:  'Poor culture fit',
  UNRESPONSIVE:      'Did not attend interview / Unresponsive',
  WITHDREW_INTEREST: 'Withdrew application',
  OTHER:             'Other',
};

const REASON_OPTIONS = DisqualifyReasonSchema.options.map((v: DisqualifyReason) => ({
  value: v,
  label: REASON_LABELS[v],
}));

interface DisqualifyData {
  reason: DisqualifyReason;
  otherText: string;
  notes: string;
  sendEmail: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: (data: DisqualifyData) => void;
  isPending?: boolean;
}

export default function DisqualifyModal({ open, onClose, onConfirm, isPending = false }: Props) {
  const [reason, setReason] = useState<DisqualifyReason | ''>('');
  const [otherText, setOtherText] = useState('');
  const [notes, setNotes] = useState('');
  const [sendEmail, setSendEmail] = useState(false);

  useEffect(() => {
    if (!open) {
      setReason('');
      setOtherText('');
      setNotes('');
      setSendEmail(false);
    }
  }, [open]);

  if (!open) return null;

  const isOther = reason === 'OTHER';
  const isValid = reason !== '' && (!isOther || otherText.trim() !== '');

  function handleConfirm() {
    if (!isValid || isPending) return;
    onConfirm({ reason: reason as DisqualifyReason, otherText, notes, sendEmail });
  }

  function handleClose() {
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.4)' }}
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl p-6 shadow-xl"
        style={{ background: 'white' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{ background: '#FEF2F2' }}
          >
            <Ban size={16} style={{ color: '#DC2626' }} />
          </div>
          <div className="flex-1">
            <h2 className="text-[15px] font-bold text-gray-900">Disqualify Candidate</h2>
            <p className="text-[12px] text-gray-400 mt-0.5">This action will move the candidate to rejected status.</p>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <X size={15} className="text-gray-400" />
          </button>
        </div>

        {/* Reason select */}
        <div className="mb-4">
          <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">
            Reason <span style={{ color: '#DC2626' }}>*</span>
          </label>
          <select
            value={reason}
            onChange={(e) => {
              setReason(e.target.value as DisqualifyReason | '');
              if (e.target.value !== 'OTHER') setOtherText('');
            }}
            className="w-full rounded-lg px-3 py-2 text-[13px] text-gray-700 outline-none transition-colors"
            style={{
              border: '1px solid #E5E7EB',
              background: '#F9FAFB',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = '#6366F1'; e.currentTarget.style.background = 'white'; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = '#E5E7EB'; e.currentTarget.style.background = '#F9FAFB'; }}
          >
            <option value="">— Select a reason —</option>
            {REASON_OPTIONS.map((r: { value: string; label: string }) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>

        {/* Other free text */}
        {isOther && (
          <div className="mb-4">
            <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">
              Please specify <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input
              type="text"
              value={otherText}
              onChange={(e) => setOtherText(e.target.value)}
              placeholder="Describe the reason…"
              className="w-full rounded-lg px-3 py-2 text-[13px] text-gray-700 outline-none transition-colors"
              style={{ border: '1px solid #E5E7EB', background: '#F9FAFB' }}
              onFocus={(e) => { e.currentTarget.style.borderColor = '#6366F1'; e.currentTarget.style.background = 'white'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = '#E5E7EB'; e.currentTarget.style.background = '#F9FAFB'; }}
            />
          </div>
        )}

        {/* Internal notes */}
        <div className="mb-5">
          <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">
            Internal notes <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Internal notes — not visible to the candidate"
            rows={3}
            className="w-full rounded-lg px-3 py-2 text-[13px] text-gray-700 outline-none resize-none transition-colors"
            style={{ border: '1px solid #E5E7EB', background: '#F9FAFB' }}
            onFocus={(e) => { e.currentTarget.style.borderColor = '#6366F1'; e.currentTarget.style.background = 'white'; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = '#E5E7EB'; e.currentTarget.style.background = '#F9FAFB'; }}
          />
        </div>

        {/* Email toggle */}
        <div
          className="flex items-start gap-3 rounded-xl p-3 mb-6"
          style={{ background: '#F8FAFC', border: '1px solid #F1F5F9' }}
        >
          <Switch
            checked={sendEmail}
            onCheckedChange={setSendEmail}
            className="mt-0.5"
          />
          <div>
            <p className="text-[13px] font-semibold text-gray-700">Send rejection email</p>
            <p className="text-[12px] text-gray-400 mt-0.5">
              A rejection email will be sent using your configured template.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded-lg text-[13px] font-semibold text-gray-500 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!isValid || isPending}
            className="px-4 py-2 rounded-lg text-[13px] font-bold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: isValid && !isPending ? '#DC2626' : '#EF4444' }}
            onMouseEnter={(e) => { if (isValid && !isPending) e.currentTarget.style.background = '#B91C1C'; }}
            onMouseLeave={(e) => { if (isValid && !isPending) e.currentTarget.style.background = '#DC2626'; }}
          >
            {isPending ? 'Disqualifying…' : 'Confirm Disqualify'}
          </button>
        </div>
      </div>
    </div>
  );
}
