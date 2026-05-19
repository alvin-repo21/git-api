'use client';

import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  variant: 'danger' | 'warning';
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  variant,
  isPending,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancel();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmBg = variant === 'danger' ? '#EF4444' : '#D97706';

  return (
    <>
      <div
        className="fixed inset-0 z-60 h-full"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={onCancel}
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-60 flex items-center justify-center">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          className="bg-white rounded-2xl p-6 shadow-2xl w-80 space-y-4"
        >
          <p id="confirm-dialog-title" className="text-[14px] font-semibold text-gray-900">
            {title}
          </p>
          <p className="text-[13px] text-gray-500">{description}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onConfirm}
              disabled={isPending}
              className="flex-1 inline-flex items-center justify-center gap-1.5 text-[13px] font-bold text-white rounded-xl py-2 disabled:opacity-60"
              style={{ background: confirmBg }}
            >
              {isPending && <Loader2 size={13} className="animate-spin" />}
              {confirmLabel}
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={isPending}
              className="flex-1 text-[13px] font-medium text-gray-600 rounded-xl py-2 border border-gray-200 hover:bg-gray-50 disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
