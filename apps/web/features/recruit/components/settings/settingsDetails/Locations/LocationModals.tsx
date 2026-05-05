'use client';

import { Trash2, Ban, CircleCheck } from 'lucide-react';
import { Button } from '@payezy/ui';

interface ModalShellProps {
  children: React.ReactNode;
}

function ModalShell({ children }: ModalShellProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="bg-white p-6 text-center w-138"
        style={{ borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
      >
        {children}
      </div>
    </div>
  );
}

interface ModalProps {
  name: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteLocationModal({ name, onConfirm, onClose }: ModalProps) {
  return (
    <ModalShell>
      <div className="flex justify-center mb-4">
        <Trash2 size={70} className="text-red-400" />
      </div>
      <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
        {name}
      </h2>
      <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
        This location will be removed from the dropdown options. Existing job postings will not be
        affected.
      </p>
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onClose}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all"
        >
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={onConfirm}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90"
          style={{ background: '#EF4444' }}
        >
          Delete
        </Button>
      </div>
    </ModalShell>
  );
}

export function DeactivateLocationModal({ name, onConfirm, onClose }: ModalProps) {
  return (
    <ModalShell>
      <div className="flex justify-center mb-4">
        <Ban size={70} className="text-red-400" />
      </div>
      <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
        {name} to Inactive?
      </h2>
      <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
        This location will be marked as inactive and hidden from active job posting options. You can
        restore it at any time.
      </p>
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onClose}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all"
        >
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={onConfirm}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90"
        >
          Set Inactive
        </Button>
      </div>
    </ModalShell>
  );
}

export function RevertLocationModal({ name, onConfirm, onClose }: ModalProps) {
  return (
    <ModalShell>
      <div className="flex justify-center mb-4">
        <CircleCheck size={70} className="text-green-400" />
      </div>
      <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
        {name} to Active?
      </h2>
      <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
        This location will be marked as active and available again in job posting options.
      </p>
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onClose}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all"
        >
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={onConfirm}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90"
        >
          Restore
        </Button>
      </div>
    </ModalShell>
  );
}
