'use client';

import { type ElementType, useState } from 'react';
import { Link, MoreHorizontal, Pencil, Printer, Star, Trash2 } from 'lucide-react';

export type ApplicantMenuAction =
  | 'star'
  | 'print'
  | 'copy-link'
  | 'edit'
  | 'remove-from-job'
  | 'restore'
  | 'disqualify'
  | 'email'
  | 'schedule';

interface MenuItem {
  icon: ElementType;
  label: string;
  action: ApplicantMenuAction;
  danger?: boolean;
  iconColor?: string;
}

const STATIC_ITEMS: MenuItem[] = [
  { icon: Printer, label: 'Print profile', action: 'print' },
  { icon: Link, label: 'Copy link', action: 'copy-link' },
  { icon: Pencil, label: 'Edit applicant', action: 'edit' },
];

const REMOVE_ITEM: MenuItem = { icon: Trash2, label: 'Remove from job', action: 'remove-from-job', danger: true };

export default function ApplicationsMoreMenu({
  onAction,
  isStarred = false,
  canRemove = false,
}: {
  onAction: (action: ApplicantMenuAction) => void;
  isStarred?: boolean;
  canRemove?: boolean;
}) {
  const [open, setOpen] = useState(false);

  const starItem: MenuItem = {
    icon: Star,
    label: isStarred ? 'Unstar applicant' : 'Star applicant',
    action: 'star',
    ...(isStarred ? { iconColor: '#EAB308' } : {}),
  };

  const menuItems = [starItem, ...STATIC_ITEMS, ...(canRemove ? [REMOVE_ITEM] : [])];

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
            className="absolute right-0 top-12 z-20 w-44 rounded-xl shadow-lg py-1"
            style={{ background: 'white', border: '1px solid #F1F5F9' }}
          >
            {menuItems.map(({ icon: Icon, label, action, danger, iconColor }) => (
              <button
                key={action}
                onClick={() => {
                  setOpen(false);
                  onAction(action);
                }}
                className="w-full text-left px-4 py-2 text-[12px] font-semibold flex items-center gap-2 hover:bg-gray-50"
                style={{ color: danger ? '#DC2626' : '#374151' }}
              >
                <Icon size={13} style={iconColor ? { color: iconColor } : undefined} />
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
