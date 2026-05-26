'use client';

import { useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Calendar,
  Mail,
  MessageSquare,
  Clock,
  MapPin,
  Briefcase,
  Star,
  CheckCircle,
  Video,
  Phone,
  Users,
} from 'lucide-react';
import {
  nameToColor,
  relativeTime,
  formatShortDate,
  SOURCE_LABELS,
  STAGE_COLORS,
  EVENT_TYPE_LABELS,
} from './applicantUtils';
import { useApplicantDetail } from '../../../hooks/useApplicantDetail';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';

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
  opened: 'opened',
};

interface Applicant {
  applied_at?: string | null;
  pipeline_stage?: string | null;
  stage_changed_at?: string | null;
  source?: string | null;
  location_city?: string | null;
  right_to_work?: boolean;
  rating?: number | null;
}

interface Email {
  id: string;
  subject?: string;
  status?: string;
  sent_at?: string;
}

interface Event {
  id: string;
  title?: string;
  status?: string;
  event_type?: string;
  scheduled_date?: string;
  start_time?: string;
}

interface Comment {
  id: string;
  content?: string;
  created_at?: string;
  profiles?: { full_name?: string };
}

export default function ApplicationsOverviewSidebar({ applicantId }: { applicantId: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const { formatDate } = useDateTimeFormat();
  const { data, isLoading } = useApplicantDetail(applicantId);

  if (collapsed) {
    return (
      <div
        className="shrink-0 flex flex-col items-center pt-4 gap-3"
        style={{ width: 32, borderLeft: '1.5px solid #F1F5F9', background: '#FAFAFA' }}
      >
        <button
          onClick={() => setCollapsed(false)}
          className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft size={14} style={{ color: '#9CA3AF' }} />
        </button>
        <div className="flex flex-col gap-2 mt-2">
          {[Mail, MessageSquare, Calendar].map((Icon, i) => (
            <div
              key={i}
              className="w-6 h-6 rounded-full flex items-center justify-center"
              style={{ background: '#F3F4F6' }}
            >
              <Icon size={10} style={{ color: '#9CA3AF' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div
        className="shrink-0 overflow-y-auto"
        style={{ width: 300, borderLeft: '1.5px solid #F1F5F9', background: '#FAFAFA' }}
      >
        <div
          className="flex items-center justify-between px-4 py-3 sticky top-0 z-10"
          style={{ borderBottom: '1px solid #F1F5F9', background: '#FAFAFA' }}
        >
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-wide">
            Overview
          </span>
          <button
            onClick={() => setCollapsed(true)}
            className="w-5 h-5 flex items-center justify-center hover:bg-gray-200 rounded-full transition-colors"
          >
            <ChevronRight size={12} style={{ color: '#9CA3AF' }} />
          </button>
        </div>
        <div className="p-4 space-y-3">
          <div className="rounded-[14px] h-40 bg-gray-100 animate-pulse" />
          <div className="rounded-[14px] h-16 bg-gray-100 animate-pulse" />
          <div className="rounded-[14px] h-24 bg-gray-100 animate-pulse" />
        </div>
      </div>
    );
  }

  const { candidate, application, communications, interviews } = data;

  // PE-310 universal 12-stage pipeline.
  const APPLICATION_STATUS_STAGE: Record<string, string> = {
    APPLIED: 'applied',
    SCREENING: 'screening',
    SENT_TO_CLIENT: 'sent_to_client',
    INTERVIEW: 'interview',
    REFERENCE_CHECK: 'reference_check',
    TRAINING: 'training',
    DBS: 'dbs',
    STAGE_2_COMPLIANCE: 'stage_2_compliance',
    CLIENT_INTERVIEW: 'client_interview',
    OFFER: 'offer',
    HIRED: 'hired',
    REJECTED: 'rejected',
    WITHDRAWN: 'withdrawn',
  };

  const applicant: Applicant = {
    applied_at: application.appliedAt ?? null,
    pipeline_stage:
      APPLICATION_STATUS_STAGE[application.status] ?? application.status?.toLowerCase() ?? null,
    stage_changed_at: application.currentStageEnteredAt ?? null,
    source: application.source?.toLowerCase() ?? null,
    location_city: [candidate.town, candidate.postcode].filter(Boolean).join(', ') || candidate.legacyLocation || null,
    right_to_work: candidate.rightToWork === 'CONFIRMED',
    rating: null,
  };

  const emails: Email[] = (communications ?? []).map(
    (c: {
      id: string;
      subject: string;
      status: string;
      sentAt: string | null;
      createdAt: string;
    }) => ({
      id: c.id,
      subject: c.subject,
      status: EMAIL_STATUS_MAP[c.status] ?? 'sent',
      sent_at: c.sentAt ?? c.createdAt,
    }),
  );

  const events: Event[] = (interviews ?? []).map(
    (iv: {
      id: string;
      interviewType: string;
      scheduledAt: string;
      durationMinutes: number;
      status: string;
    }) => {
      const start = new Date(iv.scheduledAt);
      const pad = (n: number) => String(n).padStart(2, '0');
      return {
        id: iv.id,
        title: INTERVIEW_TYPE_LABEL[iv.interviewType] ?? iv.interviewType,
        status: INTERVIEW_STATUS_MAP[iv.status] ?? 'scheduled',
        event_type: INTERVIEW_TYPE_EVENT[iv.interviewType] ?? 'meeting',
        scheduled_date: start.toISOString().slice(0, 10),
        start_time: `${pad(start.getHours())}:${pad(start.getMinutes())}`,
      };
    },
  );

  const comments: Comment[] = [];

  const appliedDate = applicant.applied_at ? new Date(applicant.applied_at) : null;
  const daysInPipeline = appliedDate
    ? Math.max(0, Math.round((Date.now() - appliedDate.getTime()) / 86400000))
    : null;
  const stageColor =
    STAGE_COLORS[(applicant.pipeline_stage ?? '') as keyof typeof STAGE_COLORS] ?? '#9CA3AF';
  const upcomingEvents = (events || []).filter((e) => e.status === 'scheduled').slice(0, 3);
  const latestComments = (comments || []).slice(-3).reverse();
  const latestEmails = (emails || []).slice(0, 2);

  void EVENT_TYPE_LABELS;

  return (
    <div
      className="shrink-0 overflow-y-auto"
      style={{ width: 300, borderLeft: '1.5px solid #F1F5F9', background: '#FAFAFA' }}
    >
      <div
        className="flex items-center justify-between px-4 py-3 sticky top-0 z-10"
        style={{ borderBottom: '1px solid #F1F5F9', background: '#FAFAFA' }}
      >
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-wide">
          Overview
        </span>
        <button
          onClick={() => setCollapsed(true)}
          className="w-5 h-5 flex items-center justify-center hover:bg-gray-200 rounded-full transition-colors"
        >
          <ChevronRight size={12} style={{ color: '#9CA3AF' }} />
        </button>
      </div>

      <div className="p-4 space-y-3">
        <div
          className="rounded-[14px] p-4"
          style={{ background: 'white', border: '1px solid #F1F5F9' }}
        >
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-wide mb-3">
            Quick Info
          </div>
          <div className="space-y-2.5">
            {(
              [
                {
                  Icon: Calendar,
                  label: 'Applied',
                  value: appliedDate ? `${formatShortDate(appliedDate, formatDate)}` : '—',
                },
                {
                  Icon: Clock,
                  label: 'Days in Pipeline',
                  value: daysInPipeline != null ? `${daysInPipeline}d` : '—',
                },
                {
                  Icon: Briefcase,
                  label: 'Source',
                  value: applicant.source
                    ? (SOURCE_LABELS[applicant.source as keyof typeof SOURCE_LABELS] ??
                      applicant.source)
                    : '—',
                },
                {
                  Icon: MapPin,
                  label: 'Location',
                  value: applicant.location_city ?? '—',
                },
                {
                  Icon: CheckCircle,
                  label: 'Right to Work',
                  value: applicant.right_to_work ? 'Confirmed' : 'Not confirmed',
                },
              ] as const
            ).map(({ Icon, label, value }) => (
              <div key={label} className="flex items-center gap-2">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: '#EFF6FF' }}
                >
                  <Icon size={9} style={{ color: '#1D4ED8' }} />
                </div>
                <span className="text-[11px] text-gray-500 flex-1">{label}</span>
                <span className="text-[11px] font-semibold text-gray-700 text-right">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="rounded-[14px] p-4"
          style={{ background: 'white', border: '1px solid #F1F5F9' }}
        >
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-wide mb-2">
            Current Stage
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ background: stageColor }}
            />
            <span className="text-[13px] font-bold" style={{ color: stageColor }}>
              {applicant.pipeline_stage
                ? applicant.pipeline_stage.charAt(0).toUpperCase() +
                  applicant.pipeline_stage.slice(1)
                : 'New'}
            </span>
          </div>
          {applicant.stage_changed_at && (
            <div className="text-[11px] text-gray-400 mt-1">
              Since {formatShortDate(applicant.stage_changed_at, formatDate)}
            </div>
          )}
        </div>

        {(applicant.rating ?? 0) > 0 && (
          <div
            className="rounded-[14px] p-4"
            style={{ background: 'white', border: '1px solid #F1F5F9' }}
          >
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-wide mb-2">
              Rating
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={15}
                  fill={n <= (applicant.rating ?? 0) ? '#F59E0B' : 'none'}
                  style={{ color: n <= (applicant.rating ?? 0) ? '#F59E0B' : '#E5E7EB' }}
                />
              ))}
              <span className="text-[12px] font-semibold text-gray-600 ml-1">
                {applicant.rating}/5
              </span>
            </div>
          </div>
        )}

        <div
          className="rounded-[14px] p-4"
          style={{ background: 'white', border: '1px solid #F1F5F9' }}
        >
          <div className="flex items-center gap-1 mb-3">
            <Calendar size={9} style={{ color: '#9CA3AF' }} />
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wide">
              Next Up
            </span>
          </div>
          {upcomingEvents.length === 0 ? (
            <div className="text-center py-2 text-[11px] text-gray-400">No upcoming events</div>
          ) : (
            <div className="space-y-2">
              {upcomingEvents.map((ev) => {
                const Icon =
                  ev.event_type === 'video_call'
                    ? Video
                    : ev.event_type === 'call'
                      ? Phone
                      : ev.event_type === 'meeting'
                        ? Users
                        : Calendar;
                return (
                  <div key={ev.id} className="flex items-start gap-2.5">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: '#EFF6FF' }}
                    >
                      <Icon size={10} style={{ color: '#1D4ED8' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-semibold text-gray-800 truncate">
                        {ev.title}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        {formatShortDate(ev.scheduled_date, formatDate)} ·{' '}
                        {ev.start_time?.slice(0, 5)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {latestEmails.length > 0 && (
          <div
            className="rounded-[14px] p-4"
            style={{ background: 'white', border: '1px solid #F1F5F9' }}
          >
            <div className="flex items-center gap-1 mb-3">
              <Mail size={9} style={{ color: '#9CA3AF' }} />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-wide">
                Latest Emails
              </span>
            </div>
            <div className="space-y-2.5">
              {latestEmails.map((em) => (
                <div key={em.id} className="flex items-start gap-2">
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                    style={{
                      background:
                        em.status === 'opened'
                          ? '#22C55E'
                          : em.status === 'sent'
                            ? '#1D4ED8'
                            : '#9CA3AF',
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-semibold text-gray-800 truncate">
                      {em.subject}
                    </div>
                    <div className="text-[11px] text-gray-400">{relativeTime(em.sent_at)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {latestComments.length > 0 && (
          <div
            className="rounded-[14px] p-4"
            style={{ background: 'white', border: '1px solid #F1F5F9' }}
          >
            <div className="flex items-center gap-1 mb-3">
              <MessageSquare size={9} style={{ color: '#9CA3AF' }} />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-wide">
                Latest Comments
              </span>
            </div>
            <div className="space-y-3">
              {latestComments.map((c) => {
                const authorName = c.profiles?.full_name || 'Team Member';
                const [cg1 = '#6366F1', cg2 = '#818CF8'] = nameToColor(authorName) ?? [];
                return (
                  <div key={c.id} className="flex items-start gap-2">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] font-black shrink-0"
                      style={{ background: `linear-gradient(135deg,${cg1},${cg2})` }}
                    >
                      {authorName
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')
                        .toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[11px] font-bold text-gray-700 truncate">
                          {authorName}
                        </span>
                        <span className="text-[10px] text-gray-400 shrink-0">
                          {relativeTime(c.created_at)}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-500 leading-relaxed line-clamp-2 mt-0.5">
                        {c.content}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
