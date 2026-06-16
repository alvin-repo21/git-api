import { z } from 'zod';

export const WeekDaySchema = z.enum(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']);
export type WeekDay = z.infer<typeof WeekDaySchema>;

/**
 * Form schema for the Schedule Interview / Schedule Event panel.
 *
 * Supports two modes:
 * - MANUAL: recruiter picks a specific date/time
 * - SELF_SCHEDULE: recruiter sets an availability window, candidate picks their own time
 */

// Full interview type enum matching the PE-64 backend schema.
export const FullInterviewTypeSchema = z.enum([
  'PHONE',
  'VIDEO',
  'IN_PERSON',
  'TECHNICAL',
  'PANEL',
  'ASSESSMENT',
  'TASK',
  'REMINDER',
]);
export type FullInterviewType = z.infer<typeof FullInterviewTypeSchema>;

// Interview types that are actually "events" (no scorecard, simpler form)
export const EVENT_ONLY_TYPES = ['TASK', 'REMINDER'] as const;

export const InterviewNotificationPrefsSchema = z.object({
  sendCalendarInvite: z.boolean().default(true),
  sendCandidateConfirmation: z.boolean().default(true),
  sendReminder24h: z.boolean().default(false),
});
export type InterviewNotificationPrefs = z.infer<typeof InterviewNotificationPrefsSchema>;

// PE-155: Schedule mode
export const ScheduleModeSchema = z.enum(['MANUAL', 'SELF_SCHEDULE']);
export type ScheduleMode = z.infer<typeof ScheduleModeSchema>;

// PE-155: Weekday enum for self-schedule available days
export const WEEKDAY_OPTIONS = [
  { value: 'MON', label: 'Mon' },
  { value: 'TUE', label: 'Tue' },
  { value: 'WED', label: 'Wed' },
  { value: 'THU', label: 'Thu' },
  { value: 'FRI', label: 'Fri' },
  { value: 'SAT', label: 'Sat' },
  { value: 'SUN', label: 'Sun' },
] as const;

export const AVAILABLE_DAYS_DEFAULT = ['MON', 'TUE', 'WED', 'THU', 'FRI'] as const;

const baseSchema = z.object({
  scheduleMode: ScheduleModeSchema.default('MANUAL'),
  applicationId: z.string().uuid('Please select a candidate'),
  interviewType: FullInterviewTypeSchema,
  title: z
    .string()
    .max(200, 'Title must be 200 characters or fewer')
    .refine((v) => v.trim() === '' || /\p{L}|\p{N}/u.test(v), {
      message: 'Title must contain at least one letter or number',
    })
    .optional(),
  // Manual mode fields
  date: z.string().optional(),
  startTime: z.string().optional(),
  durationMinutes: z.coerce.number().int().positive('Duration must be positive').default(60),
  location: z.string().max(500).optional(),
  meetingUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  interviewerIds: z.array(z.string().uuid()),
  interviewerEmails: z.array(z.string().email()).optional(),
  notes: z.string().optional(),
  round: z.coerce.number().int().min(1).max(10).default(1),
  scorecardTemplateKey: FullInterviewTypeSchema.optional(),
  notifications: InterviewNotificationPrefsSchema.default({
    sendCalendarInvite: true,
    sendCandidateConfirmation: true,
    sendReminder24h: false,
  }),
  generateSelfScheduleLink: z.boolean().default(false),
  // PE-155: Self-schedule fields
  selfScheduleAvailableFrom: z.string().optional(),
  selfScheduleAvailableUntil: z.string().optional(),
  selfScheduleAvailableDays: z.array(WeekDaySchema).optional(),
  selfScheduleMessage: z.string().max(1000, 'Message must be 1000 characters or fewer').optional(),
});

export const scheduleInterviewSchema = baseSchema
  .refine(
    (data) => {
      const isEvent = (EVENT_ONLY_TYPES as readonly string[]).includes(data.interviewType);
      return isEvent || data.interviewerIds.length >= 1;
    },
    { message: 'At least one interviewer is required', path: ['interviewerIds'] },
  )
  .refine(
    (data) => {
      if (data.scheduleMode === 'MANUAL') {
        return !!data.date && !!data.startTime;
      }
      return true;
    },
    { message: 'Date and time are required', path: ['date'] },
  )
  .refine(
    (data) => {
      if (data.scheduleMode === 'SELF_SCHEDULE') {
        return !!data.selfScheduleAvailableFrom && !!data.selfScheduleAvailableUntil;
      }
      return true;
    },
    { message: 'Available dates are required', path: ['selfScheduleAvailableFrom'] },
  );

/** Form values type — derived from the base object schema (not the refine wrapper). */
export type ScheduleInterviewFormValues = z.infer<typeof baseSchema>;

/** Combine separate date and time fields into an ISO 8601 datetime string. */
export function toScheduledAt(date: string, time: string): string {
  return new Date(`${date}T${time}`).toISOString();
}
