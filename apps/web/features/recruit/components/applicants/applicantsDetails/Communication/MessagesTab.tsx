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

const DUMMY_EMAILS: Email[] = [
  {
    id: 'email-1',
    subject: 'Application received — next steps',
    status: 'opened',
    open_count: 2,
    sent_at: '2026-03-09T10:30:00Z',
    body: '<p>Hi Sarah,</p><p>Thank you for applying for the <strong>Senior Frontend Engineer</strong> role at PayEzy. We have reviewed your application and would love to schedule an initial screening call.</p><p>We will be in touch shortly with available times.</p><p>Best regards,<br/>The Recruitment Team</p>',
  },
  {
    id: 'email-2',
    subject: 'Interview confirmation — Panel Interview on 18 March',
    status: 'delivered',
    open_count: 0,
    sent_at: '2026-03-14T15:00:00Z',
    body: '<p>Hi Sarah,</p><p>We are pleased to confirm your <strong>Panel Interview</strong> on Wednesday 18 March at 13:00 via video call.</p><p>A Google Meet link will be sent 30 minutes before the session.</p><p>Best regards,<br/>The Recruitment Team</p>',
  },
];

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
          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-black flex-shrink-0"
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
  onEmail: () => void;
}

export function MessagesTab({ onEmail }: Props) {
  const emails = DUMMY_EMAILS;

  if (emails.length === 0) {
    return (
      <div
        className="rounded-[20px] overflow-hidden"
        style={{
          border: '1.5px solid #EFF6FF',
          background: 'linear-gradient(160deg,#F8FBFF 0%,#EFF6FF 100%)',
        }}
      >
        {/* Ghost skeleton rows */}
        <div className="px-5 pt-5 space-y-2.5 pointer-events-none select-none" aria-hidden="true">
          {[
            { w: '55%', sub: '38%' },
            { w: '72%', sub: '45%' },
            { w: '48%', sub: '30%' },
          ].map((r, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 rounded-[12px]"
              style={{
                background: 'rgba(255,255,255,0.7)',
                border: '1px solid #DBEAFE',
                opacity: 1 - i * 0.22,
              }}
            >
              <div
                className="w-8 h-8 rounded-full shrink-0"
                style={{ background: 'linear-gradient(135deg,#BFDBFE,#93C5FD)' }}
              />
              <div className="flex-1 space-y-1.5">
                <div className="h-2.5 rounded-full" style={{ width: r.w, background: '#BFDBFE' }} />
                <div className="h-2 rounded-full" style={{ width: r.sub, background: '#DBEAFE' }} />
              </div>
              <div className="w-12 h-5 rounded-full shrink-0" style={{ background: '#DBEAFE' }} />
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center justify-center py-7 text-center px-6">
          <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4 bg-blue-50">
            <Mail size={28} style={{ color: '#1f52db' }} />
          </div>
          <div className="text-[15px] font-bold text-gray-700 mb-1">Start the conversation</div>
          <div className="text-[13px] text-gray-400 mb-5 max-w-xs">
            Send an email to keep this candidate engaged. All correspondence will be tracked here.
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onEmail}
              className="px-5 py-2 rounded-full text-[13px] font-bold text-white shadow-sm transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
            >
              Send email
            </button>
            <button
              className="px-5 py-2 rounded-full text-[13px] font-bold transition-colors"
              style={{ border: '1.5px solid #E5E7EB', color: '#9CA3AF' }}
              disabled
            >
              Send text
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {emails.map((e) => (
        <EmailRow key={e.id} email={e} />
      ))}
      <button
        onClick={onEmail}
        className="flex items-center gap-2 px-4 py-2 rounded-[10px] text-[12px] font-bold transition-colors hover:bg-gray-100 mt-2"
        style={{ border: '1.5px dashed #D1D5DB', color: '#6B7280' }}
      >
        <Mail size={12} /> Send another email
      </button>
    </div>
  );
}
