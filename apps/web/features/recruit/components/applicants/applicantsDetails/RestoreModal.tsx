'use client';

import { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending?: boolean;
}

export default function RestoreModal({ open, onClose, onConfirm, isPending = false }: Props) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.4)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="restore-modal-title"
        className="relative w-full max-w-sm rounded-2xl p-6 shadow-xl"
        style={{ background: 'white' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{ background: '#F0FDF4' }}
          >
            <RotateCcw size={16} style={{ color: '#16A34A' }} />
          </div>
          <div className="flex-1">
            <h2 id="restore-modal-title" className="text-[15px] font-bold text-gray-900">Restore Applicant</h2>
            <p className="text-[12px] text-gray-400 mt-0.5">
              This will return the applicant to the Applied stage.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <X size={15} className="text-gray-400" />
          </button>
        </div>

        {/* Body */}
        <div
          className="rounded-xl p-4 mb-6 text-[13px] text-gray-600 leading-relaxed"
          style={{ background: '#F0FDF4', border: '1px solid #BBF7D0' }}
        >
          The applicant's rejected status will be removed and they will re-enter the pipeline at the <span className="font-semibold text-gray-800">Applied</span> stage.
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-[13px] font-semibold text-gray-500 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => { if (!isPending) onConfirm(); }}
            disabled={isPending}
            className="px-4 py-2 rounded-lg text-[13px] font-bold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: '#16A34A' }}
            onMouseEnter={(e) => { if (!isPending) e.currentTarget.style.background = '#15803D'; }}
            onMouseLeave={(e) => { if (!isPending) e.currentTarget.style.background = '#16A34A'; }}
          >
            {isPending ? 'Restoring…' : 'Confirm Restore'}
          </button>
        </div>
      </div>
    </div>
  );
}
