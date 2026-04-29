'use client';

import { Video, Phone, Mail, ClipboardCheck } from 'lucide-react';
import { nameToColor, EVENT_STATUS_STYLE } from './applicantUtils';

const EVENT_ICONS = {
  call: Phone,
  video_call: Video,
  meeting: Mail,
  assessment: ClipboardCheck,
  task: Mail,
  reminder: Mail,
};

interface Attendee {
  name: string;
  role?: string;
}

interface Event {
  id: string;
  event_type: keyof typeof EVENT_ICONS;
  title: string;
  status: keyof typeof EVENT_STATUS_STYLE;
  scheduled_date: string;
  start_time: string;
  end_time: string;
  location?: string | undefined;
  description?: string | undefined;
  attendees?: Attendee[] | undefined;
}

interface Props {
  events: Event[];
  onSchedule: () => void;
}

function EventCard({ event }: { event: Event }) {
  const Icon = EVENT_ICONS[event.event_type] ?? Mail;
  const st = EVENT_STATUS_STYLE[event.status] ?? EVENT_STATUS_STYLE.scheduled;
  const attendees = Array.isArray(event.attendees) ? event.attendees : [];

  return (
    <div
      className="rounded-[14px] p-4 mb-3"
      style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: '#EFF6FF', border: '1.5px solid #BFDBFE' }}
        >
          <Icon size={15} style={{ color: '#1D4ED8' }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[13px] font-bold text-gray-800">{event.title}</span>
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: st.bg, color: st.color }}
            >
              {st.label}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px]">
            <div>
              <span className="text-gray-400 font-medium">Date</span>
              <div className="text-gray-800 font-semibold mt-0.5">
                {new Date(event.scheduled_date).toLocaleDateString('en-GB', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </div>
            </div>
            <div>
              <span className="text-gray-400 font-medium">Time</span>
              <div className="text-gray-800 font-semibold mt-0.5">
                {event.start_time} – {event.end_time}
              </div>
            </div>
            {event.location && (
              <div className="col-span-2">
                <span className="text-gray-400 font-medium">Location</span>
                <div className="text-blue-600 mt-0.5 truncate">{event.location}</div>
              </div>
            )}
            {attendees.length > 0 && (
              <div className="col-span-2">
                <span className="text-gray-400 font-medium">Attendees</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {attendees.map((a, i) => {
                    const [g1 = '#818CF8', g2 = '#60A5FA'] = nameToColor(a.name || '') ?? [];
                    return (
                      <div key={i} className="flex items-center gap-1.5">
                        <div
                          className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[8px] font-black"
                          style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
                        >
                          {(a.name || '')[0]}
                        </div>
                        <span className="text-[11px] text-gray-700 font-medium">{a.name}</span>
                        {a.role && <span className="text-[10px] text-gray-400">({a.role})</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            {event.description && (
              <div className="col-span-2">
                <span className="text-gray-400 font-medium">Description</span>
                <div className="text-gray-700 mt-0.5 text-[12px]">{event.description}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EventsTab({ events, onSchedule }: Props) {
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center px-6">
        <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-3 bg-green-100">
          <Phone size={28} style={{ color: '#059669' }} />
        </div>
        <div className="text-[15px] font-bold text-gray-700 mb-1">No events scheduled</div>
        <div className="text-[13px] text-gray-400 mb-5 max-w-xs">
          Schedule a call, video interview, or meeting with this applicant to move them forward.
        </div>
        <button
          onClick={onSchedule}
          className="px-5 py-2 rounded-full text-[13px] font-bold text-white shadow-sm transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
        >
          Schedule event
        </button>
      </div>
    );
  }

  return (
    <div>
      {events.map((e: Event) => (
        <EventCard key={e.id} event={e} />
      ))}
      <button
        onClick={onSchedule}
        className="flex items-center gap-2 px-4 py-2 rounded-[10px] text-[12px] font-bold transition-colors hover:bg-gray-100 mt-2"
        style={{ border: '1.5px dashed #D1D5DB', color: '#6B7280' }}
      >
        <Phone size={12} /> Schedule another event
      </button>
    </div>
  );
}
