'use client';

import { useState } from 'react';
import { Mail, ChevronDown, ChevronUp } from 'lucide-react';
import { relativeTime } from './applicantUtils';

const EMAIL_STATUS_STYLE = {
  opened: { bg: '#DCFCE7', color: '#15803D', label: 'Opened' },
  clicked: { bg: '#DBEAFE', color: '#1D4ED8', label: 'Clicked' },
  delivered: { bg: '#EFF6FF', color: '#2563EB', label: 'Delivered' },
  sent: { bg: '#F3F4F6', color: '#6B7280', label: 'Sent' },
  bounced: { bg: '#FEE2E2', color: '#DC2626', label: 'Bounced' },
  failed: { bg: '#FEE2E2', color: '#DC2626', label: 'Failed' },
} as const;

interface Email {
  id: string;
  subject: string;
  status: keyof typeof EMAIL_STATUS_STYLE;
  open_count: number;
  sent_at: string;
  body: string;
}

function EmailRow({ email }: { email: Email }) {
  const [expanded, setExpanded] = useState(false);
  const st = EMAIL_STATUS_STYLE[email.status] ?? EMAIL_STATUS_STYLE.sent;

  return (
    <div className="rounded-[14px] mb-3 overflow-hidden" style={{ border: '1.5px solid #F1F5F9' }}>
      <div
        className="flex items-center gap-3 p-4 cursor-pointer"
        onClick={() => setExpanded((v) => !v)}
        style={{ background: 'white' }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-[10px] font-black shrink-0"
          style={{ background: 'linear-gradient(135deg,#818CF8,#60A5FA)' }}
        >
          TM
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-bold text-gray-800 truncate">{email.subject}</div>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              className="text-[11px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: st.bg, color: st.color }}
            >
              {st.label}
              {email.open_count > 0
                ? ` (${email.open_count} time${email.open_count !== 1 ? 's' : ''})`
                : ''}
            </span>
            <span className="text-[11px] text-gray-400">{relativeTime(email.sent_at)}</span>
          </div>
        </div>
        {expanded ? (
          <ChevronUp size={14} className="text-gray-400" />
        ) : (
          <ChevronDown size={14} className="text-gray-400" />
        )}
      </div>
      {expanded && (
        <div
          className="px-4 pb-4 pt-2 text-[13px] text-gray-700 leading-relaxed"
          style={{ borderTop: '1px solid #F9FAFB' }}
          dangerouslySetInnerHTML={{ __html: email.body }}
        />
      )}
    </div>
  );
}

interface Props {
  emails: Email[];
  onEmail: () => void;
}

export function MessagesTab({ emails, onEmail }: Props) {
  if (emails.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center px-6">
        <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4 bg-blue-50">
          <Mail size={28} style={{ color: '#1f52db' }} />
        </div>
        <div className="text-[15px] font-bold text-gray-700 mb-1">No messages yet</div>
        <div className="text-[13px] text-gray-400 mb-5 max-w-xs">
          All the messages you send will appear here.
        </div>
      </div>
    );
  }

  return (
    <div>
      {emails.map((e) => (
        <EmailRow key={e.id} email={e} />
      ))}
    </div>
  );
}
