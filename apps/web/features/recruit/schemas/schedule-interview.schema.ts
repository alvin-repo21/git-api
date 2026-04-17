import { z } from 'zod';

/**
 * Form schema for the Schedule Interview / Schedule Event panel.
 *
 * Maps to CreateInterviewScheduleSchema from @payezy/contracts but is
 * tailored for the form layer (date + time as separate fields, friendlier
 * error messages, defaults for optional fields).
 *
 * NOTE: The full InterviewType enum (with ASSESSMENT, TASK, REMINDER) and
 * InterviewNotificationPrefsSchema are defined locally until @payezy/contracts
 * publishes the PE-64 additions. Once published, replace these with the
 * contracts imports.
 */

// Full interview type enum matching the PE-64 backend schema.
// @payezy/contracts@0.0.19 only has the first 5; the rest are added in PE-64.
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

const baseSchema = z.object({
  applicationId: z.string().uuid('Please select a candidate'),
  interviewType: FullInterviewTypeSchema,
  title: z.string().max(200, 'Title must be 200 characters or fewer').optional(),
  date: z.string().min(1, 'Date is required'),
  startTime: z.string().min(1, 'Start time is required'),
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
});

export const scheduleInterviewSchema = baseSchema.refine(
  (data) => {
    const isEvent = (EVENT_ONLY_TYPES as readonly string[]).includes(data.interviewType);
    return isEvent || data.interviewerIds.length >= 1;
  },
  { message: 'At least one interviewer is required', path: ['interviewerIds'] },
);

/** Form values type — derived from the base object schema (not the refine wrapper). */
export type ScheduleInterviewFormValues = z.infer<typeof baseSchema>;

/** Combine separate date and time fields into an ISO 8601 datetime string. */
export function toScheduledAt(date: string, time: string): string {
  return new Date(`${date}T${time}`).toISOString();
}
