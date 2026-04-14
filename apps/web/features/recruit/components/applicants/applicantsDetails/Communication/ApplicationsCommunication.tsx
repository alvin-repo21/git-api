'use client';

import { useState } from 'react';
import { useApplicantDetail } from '../../../../hooks/useApplicantDetail';
import { EventsTab } from './EventsTab';
import { MessagesTab } from './MessagesTab';

const INTERVIEW_TYPE_LABEL: Record<string, string> = {
  PHONE: 'Phone Interview',
  VIDEO: 'Video Interview',
  IN_PERSON: 'In-Person Interview',
  TECHNICAL: 'Technical Interview',
  PANEL: 'Panel Interview',
};

const INTERVIEW_TYPE_EVENT: Record<string, string> = {
  PHONE: 'call',
  VIDEO: 'video_call',
  IN_PERSON: 'meeting',
  TECHNICAL: 'assessment',
  PANEL: 'meeting',
};

const INTERVIEW_STATUS_MAP: Record<string, string> = {
  SCHEDULED: 'scheduled',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'cancelled',
};

const EMAIL_STATUS_MAP: Record<string, string> = {
  queued: 'sent',
  sent: 'sent',
  delivered: 'delivered',
  bounced: 'bounced',
  failed: 'failed',
};

export function ApplicationsCommunication({ applicantId }: { applicantId: string }) {
  const [inner, setInner] = useState('messages');
  const { data, isLoading } = useApplicantDetail(applicantId);

  const emails = (data?.communications ?? []).map(
    (c: {
      id: string;
      subject: string;
      status: string;
      sentAt: string | null;
      createdAt: string;
    }) => ({
      id: c.id,
      subject: c.subject,
      status: (EMAIL_STATUS_MAP[c.status] ?? 'sent') as
        | 'sent'
        | 'delivered'
        | 'bounced'
        | 'failed'
        | 'opened'
        | 'clicked',
      open_count: 0,
      sent_at: c.sentAt ?? c.createdAt,
      body: '',
    }),
  );

  const events = (data?.interviews ?? []).map(
    (iv: {
      id: string;
      interviewType: string;
      scheduledAt: string;
      durationMinutes: number;
      status: string;
      meetingUrl?: string | null;
      location?: string | null;
      notes?: string | null;
    }) => {
      const start = new Date(iv.scheduledAt);
      const end = new Date(start.getTime() + iv.durationMinutes * 60000);
      const pad = (n: number) => String(n).padStart(2, '0');
      return {
        id: iv.id,
        event_type: (INTERVIEW_TYPE_EVENT[iv.interviewType] ?? 'meeting') as
          | 'call'
          | 'video_call'
          | 'meeting'
          | 'assessment'
          | 'task'
          | 'reminder',
        title: INTERVIEW_TYPE_LABEL[iv.interviewType] ?? iv.interviewType,
        status: (INTERVIEW_STATUS_MAP[iv.status] ?? 'scheduled') as
          | 'scheduled'
          | 'completed'
          | 'cancelled'
          | 'no_show',
        scheduled_date: start.toISOString().slice(0, 10),
        start_time: `${pad(start.getHours())}:${pad(start.getMinutes())}`,
        end_time: `${pad(end.getHours())}:${pad(end.getMinutes())}`,
        ...(iv.meetingUrl != null
          ? { location: iv.meetingUrl }
          : iv.location != null
            ? { location: iv.location }
            : {}),
        ...(iv.notes != null ? { description: iv.notes } : {}),
        attendees: [] as { name: string; role?: string }[],
      };
    },
  );

  const tabCounts = { messages: emails.length, events: events.length };

  return (
    <div className="p-6">
      <div
        className="flex items-center gap-1 mb-5 p-1 rounded-full w-fit"
        style={{ background: '#F3F4F6' }}
      >
        {(
          [
            ['messages', 'Messages'],
            ['events', 'Events'],
          ] as [string, string][]
        ).map(([v, l]) => (
          <button
            key={v}
            onClick={() => setInner(v)}
            className="px-4 py-1.5 rounded-full text-[13px] font-bold transition-all"
            style={{
              background: inner === v ? 'white' : 'transparent',
              color: inner === v ? '#111827' : '#9CA3AF',
              boxShadow: inner === v ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            {isLoading ? l : `${l} (${tabCounts[v as keyof typeof tabCounts]})`}
          </button>
        ))}
      </div>

      {inner === 'messages' && <MessagesTab emails={emails} onEmail={() => {}} />}
      {inner === 'events' && <EventsTab events={events} onSchedule={() => {}} />}
    </div>
  );
}
