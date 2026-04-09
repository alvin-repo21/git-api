'use client';

import { useState } from 'react';
import { MessagesTab } from './MessagesTab';
import { EventsTab } from './EventsTab';

const TAB_COUNTS = { messages: 2, events: 2 };

export function ApplicationsCommunication({ applicantId: _applicantId }: { applicantId: string }) {
  const [inner, setInner] = useState('messages');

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
              {l} ({TAB_COUNTS[v as keyof typeof TAB_COUNTS]})
            </button>
          ))}
      </div>

      {inner === 'messages' && <MessagesTab onEmail={() => {}} />}
      {inner === 'events' && <EventsTab onSchedule={() => {}} />}
    </div>
  );
}
