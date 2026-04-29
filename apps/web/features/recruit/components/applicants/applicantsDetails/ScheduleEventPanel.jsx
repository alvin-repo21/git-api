import { useState, useEffect } from 'react';
import {
  X,
  Video,
  Phone,
  Users,
  Briefcase,
  ClipboardList,
  Bell,
  MapPin,
  Calendar,
  Clock,
} from 'lucide-react';
import { nameToColor } from './applicantUtils';

const EVENT_TYPES = [
  { value: 'video_call', label: 'Video Call', Icon: Video },
  { value: 'call', label: 'Phone Call', Icon: Phone },
  { value: 'meeting', label: 'In-Person', Icon: Users },
  { value: 'assessment', label: 'Assessment', Icon: Briefcase },
  { value: 'task', label: 'Task', Icon: ClipboardList },
  { value: 'reminder', label: 'Reminder', Icon: Bell },
];

const DUMMY_PROFILES = [
  { id: 'u-1', full_name: 'Alex Johnson', role: 'recruiter' },
  { id: 'u-2', full_name: 'Maria Chen', role: 'engineering_lead' },
  { id: 'u-3', full_name: 'Tom Barrett', role: 'senior_engineer' },
];

export default function ScheduleEventPanel({ open, onClose, applicant, onEventAdded }) {
  const [eventType, setEventType] = useState('video_call');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('09:30');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [attendees, setAttendees] = useState(['u-1']);

  useEffect(() => {
    if (!open) return;
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate() + 1).padStart(2, '0');
    setDate(`${yyyy}-${mm}-${dd}`);
  }, [open]);

  function toggleAttendee(id) {
    setAttendees((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleSave() {
    if (!title.trim() || !date) return;
    const attendeeProfiles = DUMMY_PROFILES.filter((p) => attendees.includes(p.id)).map((p) => ({
      id: p.id,
      name: p.full_name,
    }));
    onEventAdded?.({
      id: `ev-${Date.now()}`,
      event_type: eventType,
      title: title.trim(),
      description: description.trim() || null,
      scheduled_date: date,
      start_time: startTime,
      end_time: endTime,
      attendees: attendeeProfiles,
      location: location.trim() || null,
      status: 'scheduled',
    });
    setTitle('');
    setDescription('');
    setLocation('');
    onClose();
  }

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 h-full bg-black/20" onClick={onClose} />
      <div
        className="fixed right-0 top-0 bottom-0 z-50 flex flex-col h-full shadow-2xl"
        style={{
          width: 420,
          background: 'white',
          animation: 'slideInRight 0.3s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-4 shrink-0"
          style={{ borderBottom: '1.5px solid #F1F5F9' }}
        >
          <div>
            <div className="text-[15px] font-black text-gray-900">Schedule Event</div>
            <div className="text-[12px] text-gray-500 mt-0.5">
              With {applicant?.first_name} {applicant?.last_name}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <X size={16} style={{ color: '#9CA3AF' }} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-2">
              Event Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {EVENT_TYPES.map(({ value, label, Icon }) => (
                <button
                  key={value}
                  onClick={() => setEventType(value)}
                  className="flex flex-col items-center gap-1.5 py-3 rounded-[12px] text-[11px] font-bold transition-all"
                  style={{
                    border: `1.5px solid ${eventType === value ? '#1D4ED8' : '#E5E7EB'}`,
                    background: eventType === value ? '#EFF6FF' : 'white',
                    color: eventType === value ? '#1D4ED8' : '#6B7280',
                  }}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`${EVENT_TYPES.find((t) => t.value === eventType)?.label} with ${applicant?.first_name || 'Applicant'}`}
              className="w-full px-3 py-2.5 rounded-[10px] text-[13px] outline-none focus:border-blue-400 transition-all"
              style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit', color: '#111827' }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="flex items-center gap-1 text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
                <Calendar size={9} /> Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-[10px] text-[13px] outline-none focus:border-blue-400 transition-all"
                style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit', color: '#111827' }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1 text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
                  <Clock size={9} /> Start
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-[10px] text-[13px] outline-none focus:border-blue-400 transition-all"
                  style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit', color: '#111827' }}
                />
              </div>
              <div>
                <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
                  End
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-[10px] text-[13px] outline-none focus:border-blue-400 transition-all"
                  style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit', color: '#111827' }}
                />
              </div>
            </div>
          </div>

          {(eventType === 'meeting' || eventType === 'video_call') && (
            <div>
              <label className="flex items-center gap-1 text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
                <MapPin size={9} /> Location / Link
              </label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={
                  eventType === 'video_call'
                    ? 'https://meet.google.com/…'
                    : 'Office address or room'
                }
                className="w-full px-3 py-2.5 rounded-[10px] text-[13px] outline-none focus:border-blue-400 transition-all"
                style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit', color: '#111827' }}
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-2">
              Attendees
            </label>
            <div className="space-y-1.5">
              {DUMMY_PROFILES.map((p) => {
                const checked = attendees.includes(p.id);
                const [g1 = '#818CF8', g2 = '#60A5FA'] = nameToColor(p.full_name) ?? [];
                return (
                  <label
                    key={p.id}
                    className="flex items-center gap-3 px-3 py-2 rounded-[10px] cursor-pointer hover:bg-gray-50 transition-colors"
                    style={{
                      border: `1.5px solid ${checked ? '#BFDBFE' : '#F1F5F9'}`,
                      background: checked ? '#EFF6FF' : 'white',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAttendee(p.id)}
                      className="w-4 h-4 rounded"
                      style={{ accentColor: '#1D4ED8' }}
                    />
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] font-black shrink-0"
                      style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
                    >
                      {p.full_name
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')
                        .toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-semibold text-gray-800">{p.full_name}</div>
                      <div className="text-[11px] text-gray-400 capitalize">
                        {p.role?.replace('_', ' ')}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
              Notes (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add agenda items or notes for attendees…"
              rows={3}
              className="w-full px-3 py-2.5 rounded-[10px] text-[13px] placeholder-gray-400 resize-none outline-none focus:border-blue-400 transition-all"
              style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit', color: '#111827' }}
            />
          </div>
        </div>

        <div
          className="shrink-0 px-5 py-4 flex items-center justify-between gap-3"
          style={{ borderTop: '1.5px solid #F1F5F9' }}
        >
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-full text-[13px] font-bold text-gray-600 hover:bg-gray-100 transition-all"
            style={{ border: '1.5px solid #E5E7EB' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim() || !date}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
          >
            <Calendar size={13} />
            Schedule Event
          </button>
        </div>
      </div>
    </>
  );
}
