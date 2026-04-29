'use client';

import { useState } from 'react';
import { MoreHorizontal, Star, Printer, Link, Archive, Trash2 } from 'lucide-react';

const MENU_ITEMS = [
  { icon: Star, label: 'Star applicant', action: 'star' },
  { icon: Printer, label: 'Print profile', action: 'print' },
  { icon: Link, label: 'Copy link', action: 'copy-link' },
  { icon: Archive, label: 'Archive', action: 'archive' },
  { icon: Trash2, label: 'Delete', action: 'delete', danger: true },
];

export default function ApplicationsMoreMenu({ onAction }: { onAction: (action: string) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        title="More options"
        className="w-10 h-10 rounded-full flex items-center justify-center transition-all"
        style={{ background: '#F9FAFB' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#EFF6FF';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#F9FAFB';
        }}
      >
        <MoreHorizontal size={16} className="text-gray-600" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            className="absolute left-0 top-12 z-20 w-44 rounded-xl shadow-lg py-1"
            style={{ background: 'white', border: '1px solid #F1F5F9' }}
          >
            {MENU_ITEMS.map(({ icon: Icon, label, action, danger }) => (
              <button
                key={action}
                onClick={() => {
                  setOpen(false);
                  onAction(action);
                }}
                className="w-full text-left px-4 py-2 text-[12px] font-semibold flex items-center gap-2 hover:bg-gray-50"
                style={{ color: danger ? '#DC2626' : '#374151' }}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
