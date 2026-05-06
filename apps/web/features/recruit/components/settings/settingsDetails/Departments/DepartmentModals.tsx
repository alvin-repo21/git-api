'use client';

import { Trash2, Ban, CircleCheck } from 'lucide-react';
import { Button } from '@payezy/ui';

function ModalShell({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="bg-white p-6 text-center w-138 max-w-full"
        style={{ borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
        onClick={(e) => e.stopPropagation()}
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

export function DeleteDepartmentModal({ name, onConfirm, onClose }: ModalProps) {
  return (
    <ModalShell onClose={onClose}>
      <div className="flex justify-center mb-4">
        <Trash2 size={70} className="text-red-400" />
      </div>
      <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
        {name}
      </h2>
      <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
        This department will be removed from the dropdown options. Existing job postings assigned to
        this department will not be affected.
      </p>
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onClose}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold"
        >
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={onConfirm}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white hover:opacity-90"
          style={{ background: '#EF4444' }}
        >
          Delete
        </Button>
      </div>
    </ModalShell>
  );
}

export function DeactivateDepartmentModal({ name, onConfirm, onClose }: ModalProps) {
  return (
    <ModalShell onClose={onClose}>
      <div className="flex justify-center mb-4">
        <Ban size={70} className="text-amber-400" />
      </div>
      <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
        {name}
      </h2>
      <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
        This department will be marked as inactive and hidden from job posting options. You can
        restore it at any time.
      </p>
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onClose}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold"
        >
          Cancel
        </Button>
        <Button
          variant="ghost"
          onClick={onConfirm}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white hover:opacity-90"
          style={{ background: '#F59E0B' }}
        >
          Set Inactive
        </Button>
      </div>
    </ModalShell>
  );
}

export function RevertDepartmentModal({ name, onConfirm, onClose }: ModalProps) {
  return (
    <ModalShell onClose={onClose}>
      <div className="flex justify-center mb-4">
        <CircleCheck size={70} className="text-emerald-500" />
      </div>
      <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
        {name}
      </h2>
      <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
        This department will be marked as active and available again in job posting options.
      </p>
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onClose}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold"
        >
          Cancel
        </Button>
        <Button
          variant="ghost"
          onClick={onConfirm}
          className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white hover:opacity-90"
          style={{ background: '#10B981' }}
        >
          Restore
        </Button>
      </div>
    </ModalShell>
  );
}
