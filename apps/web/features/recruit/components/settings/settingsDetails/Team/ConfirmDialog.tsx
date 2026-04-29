'use client';

import { AlertTriangle, X } from 'lucide-react';

interface Props {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'default';
  isPending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  isPending = false,
  onConfirm,
  onClose,
}: Props) {
  if (!open) return null;

  const confirmBg =
    tone === 'danger'
      ? 'linear-gradient(135deg, #EF4444, #DC2626)'
      : 'linear-gradient(135deg, #6366F1, #8B5CF6)';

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
          {tone === 'danger' && (
            <div
              className="flex items-center justify-center rounded-full shrink-0"
              style={{ width: 36, height: 36, background: '#FEE2E2' }}
            >
              <AlertTriangle size={17} color="#DC2626" />
            </div>
          )}
          <div className="flex-1">
            <div className="text-[15px] font-semibold text-slate-800">{title}</div>
            {description && (
              <div className="mt-1 text-[13px] text-slate-600 leading-relaxed">{description}</div>
            )}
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

        <div
          className="flex items-center justify-end gap-2 px-6 py-4"
          style={{ borderTop: '1px solid #F1F5F9' }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="text-[13px] font-medium text-slate-600 hover:text-slate-800 rounded-[8px] px-4 transition-colors disabled:opacity-60"
            style={{ height: 34 }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="text-[13px] font-semibold text-white rounded-xl px-5 transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{ height: 36, background: confirmBg }}
          >
            {isPending ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
