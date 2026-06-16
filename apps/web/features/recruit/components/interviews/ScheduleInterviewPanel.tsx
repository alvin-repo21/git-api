'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  X,
  Video,
  Phone,
  Users,
  Briefcase,
  ClipboardList,
  Bell,
  Calendar,
  Clock,
  MapPin,
  Link as LinkIcon,
  Link2,
  Send,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react';
import type { CandidateForInterviewItem } from '@payezy/contracts';
import { formatCandidateInitials } from '../../lib/format';
import { useUiStore } from '../../stores/uiStore';
import { useDateTimeFormat } from '../../hooks/useDateTimeFormat';
import { useCandidatesForInterview } from '../../hooks/useCandidatesForInterview';
import { useCreateInterview, useTeamMembers } from '../../hooks/useScheduleInterview';
import { useLocations } from '../../hooks/useRefData';
import {
  scheduleInterviewSchema,
  type ScheduleInterviewFormValues,
  type FullInterviewType,
  type ScheduleMode,
  EVENT_ONLY_TYPES,
  WEEKDAY_OPTIONS,
  AVAILABLE_DAYS_DEFAULT,
  toScheduledAt,
} from '../../schemas/schedule-interview.schema';
import {
  Button,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  DatePicker,
  TimePicker,
  Textarea,
  Label,
  SELECT_NONE,
  toSelectValue,
  fromSelectValue,
} from '@payezy/ui';

// ── Constants ────────────────────────────────────────────────────────────────

const INTERVIEW_TYPE_CONFIG: {
  value: FullInterviewType;
  label: string;
  Icon: React.ComponentType<{ size?: number }>;
  isEvent?: boolean;
}[] = [
  { value: 'PHONE', label: 'Phone', Icon: Phone },
  { value: 'VIDEO', label: 'Video', Icon: Video },
  { value: 'IN_PERSON', label: 'In-Person', Icon: Users },
  { value: 'TECHNICAL', label: 'Technical', Icon: Briefcase },
  { value: 'PANEL', label: 'Panel', Icon: Users },
  { value: 'ASSESSMENT', label: 'Assessment', Icon: ClipboardList },
  { value: 'TASK', label: 'Task', Icon: ClipboardList, isEvent: true },
  { value: 'REMINDER', label: 'Reminder', Icon: Bell, isEvent: true },
];

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120];

const ROUND_OPTIONS = Array.from({ length: 10 }, (_, i) => i + 1);

// ── Helpers ──────────────────────────────────────────────────────────────────

function nameToColor(name = ''): [string, string] {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const colors: [string, string][] = [
    ['#818CF8', '#60A5FA'],
    ['#F472B6', '#F87171'],
    ['#34D399', '#06B6D4'],
    ['#FBBF24', '#A78BFA'],
    ['#FB923C', '#F87171'],
    ['#4ADE80', '#22D3EE'],
    ['#60A5FA', '#34D399'],
    ['#F472B6', '#FBBF24'],
  ];
  return colors[Math.abs(hash) % colors.length]!;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function weekFromToday(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

// ── Props ────────────────────────────────────────────────────────────────────

export interface ScheduleInterviewPanelProps {
  open: boolean;
  onClose: () => void;
  /** Pre-filled when opened from an applicant's detail page. */
  applicant?: {
    id: string;
    applicationId: string;
    first_name: string;
    middle_name?: string | null;
    last_name: string;
  } | null;
  /** Called after a successful schedule. */
  onScheduled?: () => void;
}

// ── Component ────────────────────────────────────────────────────────────────

export default function ScheduleInterviewPanel({
  open,
  onClose,
  applicant,
  onScheduled,
}: ScheduleInterviewPanelProps) {
  const { mutateAsync, isPending, error: mutationError } = useCreateInterview();
  const { data: teamMembers = [] } = useTeamMembers();
  const { data: locations = [] } = useLocations();
  const activeLocations = useMemo(() => locations.filter((l) => l.isActive), [locations]);
  const addToast = useUiStore((s) => s.addToast);
  const { timeFormat } = useDateTimeFormat();

  const [interviewerSearch, setInterviewerSearch] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // ── Candidate search (when no applicant pre-selected) ──
  // PE-207 / PE-310: Picker now returns one entry per candidate carrying the
  // list of their INTERVIEW-stage applications. Auto-bind when there is exactly
  // one; require a secondary job pick when there are several.
  const [candidateSearch, setCandidateSearch] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateForInterviewItem | null>(
    null,
  );

  const { data: candidateResults } = useCandidatesForInterview(
    candidateSearch,
    !applicant && candidateSearch.length >= 2,
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ScheduleInterviewFormValues>({
    resolver: zodResolver(scheduleInterviewSchema),
    defaultValues: {
      scheduleMode: 'MANUAL' as ScheduleMode,
      applicationId: applicant?.applicationId ?? '',
      interviewType: 'VIDEO',
      title: '',
      // PE-399: open with a clean form — no pre-filled date/time/round/duration,
      // so the user consciously enters every detail (avoids accidental scheduling).
      // Date/time are enforced on submit by the schema's MANUAL-mode refine;
      // round/duration fall back to the schema defaults (1 / 60 min) if untouched.
      date: '',
      startTime: '',
      // durationMinutes / round intentionally omitted — shown empty (placeholder),
      // schema .default() fills them on submit if untouched.
      interviewerIds: [],
      notes: '',
      location: '',
      meetingUrl: '',
      notifications: {
        sendCalendarInvite: true,
        sendCandidateConfirmation: true,
        sendReminder24h: false,
      },
      generateSelfScheduleLink: false,
      selfScheduleAvailableFrom: todayDate(),
      selfScheduleAvailableUntil: weekFromToday(),
      selfScheduleAvailableDays: [...AVAILABLE_DAYS_DEFAULT],
      selfScheduleMessage: '',
    },
  });

  const interviewType = watch('interviewType');
  const selectedInterviewerIds = watch('interviewerIds');
  const scheduleMode = watch('scheduleMode');
  const isSelfSchedule = scheduleMode === 'SELF_SCHEDULE';

  const isEvent = (EVENT_ONLY_TYPES as readonly string[]).includes(interviewType);

  // Reset form when panel opens/closes
  useEffect(() => {
    if (open) {
      reset({
        scheduleMode: 'MANUAL',
        applicationId: applicant?.applicationId ?? '',
        interviewType: 'VIDEO',
        title: '',
        // PE-399: clean state on open — see defaultValues above.
        date: '',
        startTime: '',
        interviewerIds: [],
        notes: '',
        location: '',
        meetingUrl: '',
        notifications: {
          sendCalendarInvite: true,
          sendCandidateConfirmation: true,
          sendReminder24h: false,
        },
        generateSelfScheduleLink: false,
        selfScheduleAvailableFrom: todayDate(),
        selfScheduleAvailableUntil: weekFromToday(),
        selfScheduleAvailableDays: [...AVAILABLE_DAYS_DEFAULT],
        selfScheduleMessage: '',
      });
      setInterviewerSearch('');
      setShowAdvanced(false);
      setCandidateSearch('');
      setSelectedCandidate(null);
    }
  }, [open, applicant?.applicationId, reset]);

  // When a candidate is selected from search, capture the row and auto-bind
  // when there is a single INTERVIEW-stage application; otherwise force the
  // recruiter to pick which job this interview is for via the sub-picker.
  function handleSelectCandidate(item: CandidateForInterviewItem) {
    setSelectedCandidate(item);
    setCandidateSearch('');
    if (item.applications.length === 1) {
      setValue('applicationId', item.applications[0]!.applicationId, { shouldValidate: true });
    } else {
      setValue('applicationId', '', { shouldValidate: true });
    }
  }

  // Filter team members for interviewer search
  const filteredMembers = useMemo(() => {
    if (!interviewerSearch.trim()) return teamMembers;
    const q = interviewerSearch.toLowerCase();
    return teamMembers.filter(
      (m) =>
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q),
    );
  }, [teamMembers, interviewerSearch]);

  function toggleInterviewer(id: string) {
    const current = selectedInterviewerIds;
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    setValue('interviewerIds', next, { shouldValidate: true });
  }

  const resolvedName = applicant
    ? [applicant.first_name, applicant.middle_name, applicant.last_name].filter(Boolean).join(' ')
    : selectedCandidate
      ? [selectedCandidate.firstName, selectedCandidate.middleName, selectedCandidate.lastName].filter(Boolean).join(' ')
      : null;

  async function onSubmit(values: ScheduleInterviewFormValues) {
    try {
      const isSelfSched = values.scheduleMode === 'SELF_SCHEDULE';

      // Self-schedule uses availableFrom as a placeholder scheduledAt
      const scheduledAt = isSelfSched
        ? new Date(`${values.selfScheduleAvailableFrom}T09:00`).toISOString()
        : toScheduledAt(values.date ?? '', values.startTime ?? '');

      await mutateAsync({
        applicationId: values.applicationId,
        interviewType: values.interviewType,
        title: values.title || undefined,
        scheduledAt,
        durationMinutes: values.durationMinutes,
        location: values.location || undefined,
        meetingUrl: values.meetingUrl || undefined,
        interviewerIds: values.interviewerIds,
        interviewerEmails: values.interviewerEmails,
        notes: values.notes || undefined,
        round: values.round,
        scorecardTemplateKey: values.scorecardTemplateKey,
        notifications: isSelfSched ? undefined : values.notifications,
        generateSelfScheduleLink: isSelfSched,
        // PE-155: Self-schedule availability config
        ...(isSelfSched
          ? {
              selfScheduleAvailableFrom: values.selfScheduleAvailableFrom,
              selfScheduleAvailableUntil: values.selfScheduleAvailableUntil,
              selfScheduleAvailableDays: values.selfScheduleAvailableDays,
              selfScheduleMessage: values.selfScheduleMessage || undefined,
            }
          : {}),
      });

      addToast({
        type: 'success',
        title: isSelfSched ? 'Self-schedule link sent' : 'Interview scheduled',
        description: resolvedName
          ? isSelfSched
            ? `Self-schedule link sent to ${resolvedName}`
            : `Interview with ${resolvedName} has been scheduled`
          : isSelfSched
            ? 'Self-schedule link has been sent'
            : 'Interview has been scheduled successfully',
      });
      onScheduled?.();
      onClose();
    } catch {
      addToast({
        type: 'error',
        title: isSelfSchedule
          ? 'Failed to send self-schedule link'
          : 'Failed to schedule interview',
      });
    }
  }

  const apiError = (() => {
    if (!mutationError) return null;
    const raw: unknown = mutationError;
    if (raw !== null && typeof raw === 'object') {
      const env = raw as Record<string, unknown>;
      if (env['error'] !== null && typeof env['error'] === 'object') {
        const msg = (env['error'] as Record<string, unknown>)['message'];
        if (typeof msg === 'string') return msg;
      }
      if (typeof env['message'] === 'string') return env['message'] as string;
    }
    return String(mutationError);
  })();

  if (!open) return null;

  const panelTitle = isEvent
    ? 'Schedule Event'
    : isSelfSchedule
      ? 'Send Self-Schedule Link'
      : 'Schedule Interview';

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-60 h-full"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="fixed top-0 right-0 z-60 flex flex-col h-full bg-white shadow-2xl"
        style={{
          width: 480,
          maxWidth: 'calc(100vw - 32px)',
          animation: 'slideInRight 0.3s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        {/* Header */}
        <div className="shrink-0 px-5 py-4" style={{ borderBottom: '1.5px solid #F1F5F9' }}>
          <div className="flex items-center justify-between">
            <div className="text-[15px] font-black text-gray-900">{panelTitle}</div>
            <div className="flex items-center gap-2">
              {!isEvent && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    const next = isSelfSchedule ? 'MANUAL' : 'SELF_SCHEDULE';
                    setValue('scheduleMode', next);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all h-8"
                >
                  <Link2 size={12} />
                  {isSelfSchedule ? 'Manual Schedule' : 'Self-Schedule Link'}
                </Button>
              )}
              <Button
                onClick={onClose}
                variant="ghost"
                className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-gray-100 transition-colors p-0"
                aria-label="Close"
              >
                <X size={16} style={{ color: '#9CA3AF' }} />
              </Button>
            </div>
          </div>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col flex-1 overflow-y-auto"
          noValidate
        >
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            {/* ─── Candidate Search (when no pre-selected applicant) ─── */}
            {!applicant && (
              <div>
                <SectionLabel>
                  Candidate
                  {errors.applicationId && (
                    <span className="ml-2 text-[11px] font-normal text-red-500">
                      {errors.applicationId.message}
                    </span>
                  )}
                </SectionLabel>

                {selectedCandidate ? (
                  <SelectedCandidateCard
                    candidate={selectedCandidate}
                    selectedApplicationId={watch('applicationId')}
                    onClear={() => {
                      setSelectedCandidate(null);
                      setValue('applicationId', '', { shouldValidate: true });
                    }}
                    onPickApplication={(applicationId) =>
                      setValue('applicationId', applicationId, { shouldValidate: true })
                    }
                  />
                ) : (
                  <div className="relative">
                    <Search
                      size={13}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <Input
                      value={candidateSearch}
                      onChange={(e) => setCandidateSearch(e.target.value)}
                      placeholder="Search candidates in Interview stage…"
                      className="w-full pl-8 pr-3 py-2.5 rounded-[10px] text-[13px] outline-none transition-all h-9.5"
                      style={{
                        border: `1.5px solid ${errors.applicationId ? '#F87171' : '#E5E7EB'}`,
                        fontFamily: 'inherit',
                        color: '#111827',
                      }}
                    />

                    {/* Search results dropdown — one row per candidate */}
                    {candidateSearch.length >= 2 &&
                      candidateResults &&
                      candidateResults.length > 0 && (
                        <div
                          className="absolute left-0 right-0 top-full mt-1 z-10 rounded-[10px] bg-white shadow-lg max-h-60 overflow-y-auto"
                          style={{ border: '1.5px solid #E5E7EB' }}
                        >
                          {candidateResults.map((item) => (
                            <button
                              key={item.candidateId}
                              type="button"
                              onClick={() => handleSelectCandidate(item)}
                              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 transition-colors text-left"
                            >
                              <div
                                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[9px] font-black shrink-0"
                                style={{
                                  background: `linear-gradient(135deg,${nameToColor([item.firstName, item.middleName, item.lastName].filter(Boolean).join(' ')).join(',')})`,
                                }}
                              >
                                {formatCandidateInitials(item)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-[12px] font-semibold text-gray-800">
                                  {[item.firstName, item.middleName, item.lastName].filter(Boolean).join(' ')}
                                </div>
                                <div className="text-[11px] text-gray-400 truncate">
                                  {item.email}
                                  {item.applications.length > 1
                                    ? ` · ${item.applications.length} Interview-stage applications`
                                    : item.applications[0]
                                      ? ` · ${item.applications[0].jobTitle}`
                                      : ''}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                    {candidateSearch.length >= 2 && candidateResults?.length === 0 && (
                      <div
                        className="absolute left-0 right-0 top-full mt-1 z-10 rounded-[10px] bg-white shadow-lg px-4 py-3 text-[12px] text-gray-400 text-center"
                        style={{ border: '1.5px solid #E5E7EB' }}
                      >
                        No candidates in Interview stage
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ─── Interview Type Chips ─── */}
            <div>
              <SectionLabel>Type</SectionLabel>
              <Controller
                name="interviewType"
                control={control}
                render={({ field }) => (
                  <div className="flex flex-wrap gap-2">
                    {INTERVIEW_TYPE_CONFIG.map(({ value, label, Icon }) => {
                      const selected = field.value === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => field.onChange(value)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-full text-[12px] font-bold transition-all"
                          style={{
                            border: `1.5px solid ${selected ? '#1D4ED8' : '#E5E7EB'}`,
                            background: selected ? '#EFF6FF' : 'white',
                            color: selected ? '#1D4ED8' : '#6B7280',
                          }}
                        >
                          <Icon size={13} />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}
              />
            </div>

            {/* ─── Title ─── */}
            <Field label="Title" error={errors.title?.message}>
              <Input
                {...register('title')}
                placeholder={
                  isEvent
                    ? 'e.g. Follow up with candidate'
                    : `e.g. Round 1 ${interviewType.replace('_', ' ').toLowerCase()} interview`
                }
                className={`${inputClass(!!errors.title)} h-9.5! rounded-xl`}
              />
            </Field>

            {/* ─── Round & Duration (interview only) ─── */}
            {!isEvent && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Round" error={errors.round?.message}>
                  <Controller
                    name="round"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value ? String(field.value) : ''}
                        onValueChange={(v) => field.onChange(Number(v))}
                      >
                        <SelectTrigger className="h-9.5! w-full rounded-xl">
                          <SelectValue placeholder="Select round" />
                        </SelectTrigger>
                        <SelectContent>
                          {ROUND_OPTIONS.map((r) => (
                            <SelectItem key={r} value={String(r)}>
                              Round {r}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                <Field label="Duration" error={errors.durationMinutes?.message}>
                  <Controller
                    name="durationMinutes"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value ? String(field.value) : ''}
                        onValueChange={(v) => field.onChange(Number(v))}
                      >
                        <SelectTrigger className="h-9.5! w-full rounded-xl">
                          <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                        <SelectContent>
                          {DURATION_OPTIONS.map((d) => (
                            <SelectItem key={d} value={String(d)}>
                              {d} min
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
              </div>
            )}

            {/* ─── Date & Time (manual mode only) ─── */}
            {!isSelfSchedule && (
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Date"
                  required
                  error={errors.date?.message}
                  icon={<Calendar size={9} />}
                >
                  <Controller
                    name="date"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        className="h-9.5! rounded-xl"
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Pick a date"
                        disablePast
                      />
                    )}
                  />
                </Field>
                <Field
                  label="Start Time"
                  required
                  error={errors.startTime?.message}
                  icon={<Clock size={9} />}
                >
                  <Controller
                    name="startTime"
                    control={control}
                    render={({ field }) => (
                      <TimePicker
                        className="h-9.5! rounded-xl"
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select time"
                        timeFormat={timeFormat}
                      />
                    )}
                  />
                </Field>
              </div>
            )}

            {/* ─── Self-Schedule Availability (self-schedule mode only) ─── */}
            {isSelfSchedule && (
              <div className="space-y-4">
                {/* Available date range */}
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label="Available From"
                    required
                    error={errors.selfScheduleAvailableFrom?.message}
                    icon={<Calendar size={9} />}
                  >
                    <Controller
                      name="selfScheduleAvailableFrom"
                      control={control}
                      render={({ field }) => (
                        <DatePicker
                          value={field.value}
                          className="h-9.5! rounded-xl"
                          onChange={field.onChange}
                          placeholder="Pick a date"
                          disablePast
                        />
                      )}
                    />
                  </Field>
                  <Field
                    label="Until"
                    required
                    error={errors.selfScheduleAvailableUntil?.message}
                    icon={<Calendar size={9} />}
                  >
                    <Controller
                      name="selfScheduleAvailableUntil"
                      control={control}
                      render={({ field }) => (
                        <DatePicker
                          className="h-9.5! rounded-xl"
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Pick a date"
                          disablePast
                        />
                      )}
                    />
                  </Field>
                </div>

                {/* Available days */}
                <div>
                  <SectionLabel>Available Days</SectionLabel>
                  <Controller
                    name="selfScheduleAvailableDays"
                    control={control}
                    render={({ field }) => (
                      <div className="flex gap-1.5">
                        {WEEKDAY_OPTIONS.map(({ value, label }) => {
                          const selected = field.value?.includes(value) ?? false;
                          return (
                            <Button
                              variant="primary"
                              key={value}
                              type="button"
                              onClick={() => {
                                const current = field.value ?? [];
                                const next = selected
                                  ? current.filter((d) => d !== value)
                                  : [...current, value];
                                field.onChange(next);
                              }}
                              className="flex-1 py-1.5 rounded-full text-[11px] font-bold transition-all h-8"
                              style={
                                selected
                                  ? {
                                      background: '#1D4ED8',
                                      color: 'white',
                                      border: '1.5px solid #1D4ED8',
                                    }
                                  : {
                                      background: 'white',
                                      color: '#6B7280',
                                      border: '1.5px solid #E5E7EB',
                                    }
                              }
                            >
                              {label}
                            </Button>
                          );
                        })}
                      </div>
                    )}
                  />
                </div>

                {/* Message to candidate */}
                <Field label="Message to Candidate" error={errors.selfScheduleMessage?.message}>
                  <Textarea
                    {...register('selfScheduleMessage')}
                    placeholder="Hi [name], please select a time that works for you..."
                    rows={8}
                    className={`${textareaClass(!!errors.selfScheduleMessage)} min-h-25! rounded-xl`}
                  />
                </Field>
              </div>
            )}
            {/* ─── Location / Meeting URL (contextual, manual mode only) ─── */}
            {!isSelfSchedule && (interviewType === 'IN_PERSON' || interviewType === 'PANEL') && (
              <Field label="Location" error={errors.location?.message} icon={<MapPin size={9} />}>
                <Controller
                  name="location"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={toSelectValue(field.value)}
                      onValueChange={(v) => field.onChange(fromSelectValue(v))}
                    >
                      <SelectTrigger
                        className={`${selectClass(!!errors.location)} h-9.5! rounded-xl w-full`}
                      >
                        <SelectValue placeholder="Select a location" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeLocations.map((l) => (
                          <SelectItem key={l.id} value={l.name}>
                            {l.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            )}

            {!isSelfSchedule &&
              (interviewType === 'VIDEO' ||
                interviewType === 'PHONE' ||
                interviewType === 'TECHNICAL') && (
                <Field
                  label="Meeting Link"
                  error={errors.meetingUrl?.message}
                  icon={<LinkIcon size={9} />}
                >
                  <Input
                    {...register('meetingUrl')}
                    placeholder="https://meet.google.com/…"
                    className={`${inputClass(!!errors.meetingUrl)} h-9.5! rounded-xl`}
                  />
                </Field>
              )}

            {/* ─── Interviewers (interview only) ─── */}
            {!isEvent && (
              <div>
                <SectionLabel>
                  Interviewers
                  {errors.interviewerIds && (
                    <span className="ml-2 text-[11px] font-normal text-red-500">
                      {errors.interviewerIds.message}
                    </span>
                  )}
                </SectionLabel>

                {/* Search */}
                <div className="relative mb-2">
                  <Search
                    size={13}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <Input
                    value={interviewerSearch}
                    onChange={(e) => setInterviewerSearch(e.target.value)}
                    placeholder="Search team members…"
                    className="w-full pl-8 pr-3 py-2  h-9.5! rounded-xl text-[13px] outline-none border border-input transition-colors"
                  />
                </div>

                {/* Selected chips */}
                {selectedInterviewerIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {selectedInterviewerIds.map((id) => {
                      const member = teamMembers.find((m) => m.id === id);
                      if (!member) return null;
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold"
                          style={{
                            background: '#EFF6FF',
                            color: '#1D4ED8',
                            border: '1px solid #BFDBFE',
                          }}
                        >
                          {member.fullName}
                          <Button
                            variant="ghost"
                            type="button"
                            onClick={() => toggleInterviewer(id)}
                            className="ml-0.5 hover:text-red-500 transition-colors p-0 h-auto w-auto"
                          >
                            <X size={12} />
                          </Button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Member list */}
                <div
                  className="space-y-1.5 max-h-40 overflow-y-auto rounded-[10px] p-1"
                  style={{ border: '1.5px solid #F1F5F9' }}
                >
                  {filteredMembers.length === 0 ? (
                    <p className="text-[12px] text-gray-400 text-center py-3">
                      {teamMembers.length === 0 ? 'No team members available' : 'No results found'}
                    </p>
                  ) : (
                    filteredMembers.map((member) => {
                      const checked = selectedInterviewerIds.includes(member.id);
                      const [g1, g2] = nameToColor(member.fullName);
                      return (
                        <Label
                          key={member.id}
                          className="flex items-center gap-3 px-3 py-2 rounded-[8px] cursor-pointer hover:bg-gray-50 transition-colors"
                          style={{
                            border: `1.5px solid ${checked ? '#BFDBFE' : 'transparent'}`,
                            background: checked ? '#F0F7FF' : 'transparent',
                          }}
                        >
                          <Input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleInterviewer(member.id)}
                            className="w-4 h-4 rounded"
                            style={{ accentColor: '#1D4ED8' }}
                          />
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] font-black shrink-0"
                            style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
                          >
                            {getInitials(member.fullName)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[12px] font-semibold text-gray-800 truncate">
                              {member.fullName}
                            </div>
                            <div className="text-[11px] text-gray-400 truncate">{member.email}</div>
                          </div>
                        </Label>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* ─── Notes ─── */}
            <Field label="Notes" error={errors.notes?.message}>
              <Textarea
                {...register('notes')}
                placeholder={
                  isEvent
                    ? 'Add a description or agenda…'
                    : 'Add agenda items or notes for interviewers…'
                }
                rows={3}
                className={`${textareaClass(!!errors.notes)} min-h-25! rounded-xl`}
              />
            </Field>

            {/* ─── Advanced Options (interview only, manual mode only) ─── */}
            {!isEvent && !isSelfSchedule && (
              <div>
                <Button
                  variant="ghost"
                  type="button"
                  onClick={() => setShowAdvanced((p) => !p)}
                  className="flex items-center p-0! h-auto w-auto gap-1.5 text-[12px] font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  {showAdvanced ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  {showAdvanced ? 'Hide' : 'Show'} advanced options
                </Button>

                {showAdvanced && (
                  <div className="mt-3 space-y-4 p-4 rounded-[12px] bg-slate-50 border border-slate-100">
                    {/* Scorecard Template */}
                    <Field label="Scorecard Template">
                      <Controller
                        name="scorecardTemplateKey"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={toSelectValue(field.value)}
                            onValueChange={(v) => field.onChange(fromSelectValue(v))}
                          >
                            <SelectTrigger className="w-full h-9.5! rounded-xl">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={SELECT_NONE}>
                                Auto (based on interview type)
                              </SelectItem>
                              {INTERVIEW_TYPE_CONFIG.filter((t) => !t.isEvent).map(
                                ({ value, label }) => (
                                  <SelectItem key={value} value={value}>
                                    {label}
                                  </SelectItem>
                                ),
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </Field>

                    {/* Notifications */}
                    <div>
                      <SectionLabel>Notifications</SectionLabel>
                      <div className="space-y-2">
                        <CheckboxRow
                          label="Send calendar invite to interviewers"
                          {...register('notifications.sendCalendarInvite')}
                        />
                        <CheckboxRow
                          label="Send confirmation email to candidate"
                          {...register('notifications.sendCandidateConfirmation')}
                        />
                        <CheckboxRow
                          label="Send reminder 24 hours before"
                          {...register('notifications.sendReminder24h')}
                        />
                      </div>
                    </div>

                    {/* Self-schedule toggle moved to header mode switch */}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* API error banner */}
          {apiError && (
            <div
              className="mx-5 mb-2 rounded-[8px] px-3 py-2.5 text-[12px] text-red-700"
              style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}
            >
              {apiError}
            </div>
          )}

          {/* Footer */}
          <div
            className="shrink-0 px-5 py-4 flex items-center justify-between gap-3"
            style={{ borderTop: '1.5px solid #F1F5F9' }}
          >
            <Button
              variant="outline"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-[13px] font-bold text-gray-600 hover:bg-gray-100 transition-all"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={isPending}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
            >
              {isPending ? (
                isSelfSchedule ? (
                  'Sending…'
                ) : (
                  'Scheduling…'
                )
              ) : (
                <>
                  <Send size={13} />
                  {isEvent
                    ? 'Schedule Event'
                    : isSelfSchedule
                      ? 'Generate & Send Link'
                      : 'Schedule Interview'}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}

// ── Shared sub-components ────────────────────────────────────────────────────

// PE-207 / PE-310: Render the candidate chosen from the picker. When the
// candidate has exactly one INTERVIEW-stage application we auto-bind it and
// display the job title as a read-only chip; when there are several, we render
// a job picker so the recruiter explicitly chooses which application this
// interview is for.
function SelectedCandidateCard({
  candidate,
  selectedApplicationId,
  onClear,
  onPickApplication,
}: {
  candidate: CandidateForInterviewItem;
  selectedApplicationId: string;
  onClear: () => void;
  onPickApplication: (applicationId: string) => void;
}) {
  const { formatDate } = useDateTimeFormat();
  const fullName = [candidate.firstName, candidate.middleName, candidate.lastName].filter(Boolean).join(' ');
  const initials = formatCandidateInitials(candidate);
  const [g1, g2] = nameToColor(fullName);
  const onlyApp = candidate.applications.length === 1 ? candidate.applications[0] : null;

  return (
    <div
      className="rounded-[10px]"
      style={{ border: '1.5px solid #BFDBFE', background: '#F0F7FF' }}
    >
      <div className="flex items-center gap-3 px-3 py-2.5">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0"
          style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-semibold text-gray-800">{fullName}</div>
          <div className="text-[11px] text-gray-400 truncate">{candidate.email}</div>
        </div>
        <Button
          variant="ghost"
          onClick={onClear}
          className="text-gray-400 hover:text-red-500 transition-colors"
          aria-label="Clear candidate px-0!"
        >
          <X size={14} />
        </Button>
      </div>

      {onlyApp ? (
        <div
          className="mx-3 mb-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold"
          style={{ background: 'white', color: '#1D4ED8', border: '1px solid #BFDBFE' }}
        >
          <Briefcase size={11} />
          {onlyApp.jobTitle}
        </div>
      ) : (
        <div className="px-3 pb-3">
          <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
            Pick which application this interview is for
          </div>
          <div className="space-y-1.5">
            {candidate.applications.map((app) => {
              const selected = app.applicationId === selectedApplicationId;
              return (
                <button
                  key={app.applicationId}
                  type="button"
                  onClick={() => onPickApplication(app.applicationId)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-[8px] text-left transition-all"
                  style={{
                    border: `1.5px solid ${selected ? '#1D4ED8' : '#E5E7EB'}`,
                    background: selected ? 'white' : '#FAFAFA',
                  }}
                >
                  <Briefcase size={12} style={{ color: selected ? '#1D4ED8' : '#9CA3AF' }} />
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-[12px] font-semibold truncate"
                      style={{ color: selected ? '#1D4ED8' : '#374151' }}
                    >
                      {app.jobTitle}
                    </div>
                    {app.appliedAt && (
                      <div className="text-[10px] text-gray-400">
                        Applied {formatDate(app.appliedAt)}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <Label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-2">
      {children}
    </Label>
  );
}

function Field({
  label,
  required,
  error,
  icon,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string | null | undefined;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="flex items-center gap-1 text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
        {icon}
        {label}
        {required && <span className="text-red-500">*</span>}
      </Label>
      {children}
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
    </div>
  );
}

function CheckboxRow({
  label,
  ...inputProps
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Label className="flex items-center gap-2.5 cursor-pointer">
      <Input
        type="checkbox"
        {...inputProps}
        className="h-4 w-4 rounded border-slate-300 text-indigo-600 cursor-pointer shrink-0"
      />
      <span className="text-[12px] text-slate-700">{label}</span>
    </Label>
  );
}

// ── Styling helpers ──────────────────────────────────────────────────────────

function inputClass(hasError: boolean): string {
  const base =
    'w-full h-[34px] rounded-[8px] text-[13px] font-medium text-slate-700 outline-none bg-[#FAFAFA] px-3 transition-colors';
  const border = hasError
    ? 'border-[1.5px] border-red-400 focus:border-red-500'
    : 'border-[1.5px] border-[#E5E7EB] focus:border-indigo-400';
  return `${base} ${border}`;
}

function selectClass(hasError: boolean): string {
  const base =
    'w-full h-[34px] rounded-[8px] text-[13px] font-medium text-slate-700 outline-none bg-[#FAFAFA] px-3 transition-colors appearance-none cursor-pointer';
  const border = hasError
    ? 'border-[1.5px] border-red-400 focus:border-red-500'
    : 'border-[1.5px] border-[#E5E7EB] focus:border-indigo-400';
  return `${base} ${border}`;
}

function textareaClass(hasError: boolean): string {
  const base =
    'w-full rounded-[8px] text-[13px] font-medium text-slate-700 outline-none bg-[#FAFAFA] px-3 py-2 transition-colors resize-none';
  const border = hasError
    ? 'border-[1.5px] border-red-400 focus:border-red-500'
    : 'border-[1.5px] border-[#E5E7EB] focus:border-indigo-400';
  return `${base} ${border}`;
}
