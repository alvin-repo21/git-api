import { z } from 'zod'

import { ApplicationStatusSchema, JobStatusSchema } from '../schemas/recruit'

import { BaseEventSchema } from './base.event'

// ── Job Posting Events ────────────────────────────────────────────────────────

export const JobPostingCreatedEventSchema = BaseEventSchema.extend({
  type: z.literal('recruit.job_posting.created'),
  payload: z.object({
    jobPostingId: z.string().uuid(),
    title: z.string(),
    status: JobStatusSchema,
  }),
})

export const JobPostingPublishedEventSchema = BaseEventSchema.extend({
  type: z.literal('recruit.job_posting.published'),
  payload: z.object({
    jobPostingId: z.string().uuid(),
    title: z.string(),
  }),
})

export const JobPostingClosedEventSchema = BaseEventSchema.extend({
  type: z.literal('recruit.job_posting.closed'),
  payload: z.object({
    jobPostingId: z.string().uuid(),
    closedById: z.string().uuid(),
  }),
})

// ── Application Events ────────────────────────────────────────────────────────

export const ApplicationReceivedEventSchema = BaseEventSchema.extend({
  type: z.literal('recruit.application.received'),
  payload: z.object({
    applicationId: z.string().uuid(),
    candidateId: z.string().uuid(),
    jobPostingId: z.string().uuid(),
  }),
})

export const ApplicationStatusChangedEventSchema = BaseEventSchema.extend({
  type: z.literal('recruit.application.status_changed'),
  payload: z.object({
    applicationId: z.string().uuid(),
    candidateId: z.string().uuid(),
    jobPostingId: z.string().uuid(),
    previousStatus: ApplicationStatusSchema,
    newStatus: ApplicationStatusSchema,
    changedById: z.string().uuid(),
  }),
})

// ── Interview Events ──────────────────────────────────────────────────────────

export const InterviewScheduledEventSchema = BaseEventSchema.extend({
  type: z.literal('recruit.interview.scheduled'),
  payload: z.object({
    interviewId: z.string().uuid(),
    applicationId: z.string().uuid(),
    candidateId: z.string().uuid(),
    scheduledAt: z.string().datetime(),
    interviewerIds: z.array(z.string().uuid()),
  }),
})

// ── Offer Events ──────────────────────────────────────────────────────────────
// recruit.offer.accepted → consumed by Onboard service to create an onboarding case.

export const OfferSentEventSchema = BaseEventSchema.extend({
  type: z.literal('recruit.offer.sent'),
  payload: z.object({
    offerId: z.string().uuid(),
    applicationId: z.string().uuid(),
    candidateId: z.string().uuid(),
  }),
})

export const OfferAcceptedEventSchema = BaseEventSchema.extend({
  type: z.literal('recruit.offer.accepted'),
  payload: z.object({
    offerId: z.string().uuid(),
    applicationId: z.string().uuid(),
    candidateId: z.string().uuid(),
    jobPostingId: z.string().uuid(),
  }),
})

export const OfferRejectedEventSchema = BaseEventSchema.extend({
  type: z.literal('recruit.offer.rejected'),
  payload: z.object({
    offerId: z.string().uuid(),
    applicationId: z.string().uuid(),
    candidateId: z.string().uuid(),
    reason: z.string().optional(),
  }),
})

// ── Discriminated union ───────────────────────────────────────────────────────
// Exhaustive over all recruit events — switch on `type` gives full type narrowing.

export const RecruitEventSchema = z.discriminatedUnion('type', [
  JobPostingCreatedEventSchema,
  JobPostingPublishedEventSchema,
  JobPostingClosedEventSchema,
  ApplicationReceivedEventSchema,
  ApplicationStatusChangedEventSchema,
  InterviewScheduledEventSchema,
  OfferSentEventSchema,
  OfferAcceptedEventSchema,
  OfferRejectedEventSchema,
])

// ── TypeScript types ──────────────────────────────────────────────────────────

export type JobPostingCreatedEvent = z.infer<typeof JobPostingCreatedEventSchema>
export type JobPostingPublishedEvent = z.infer<typeof JobPostingPublishedEventSchema>
export type JobPostingClosedEvent = z.infer<typeof JobPostingClosedEventSchema>
export type ApplicationReceivedEvent = z.infer<typeof ApplicationReceivedEventSchema>
export type ApplicationStatusChangedEvent = z.infer<typeof ApplicationStatusChangedEventSchema>
export type InterviewScheduledEvent = z.infer<typeof InterviewScheduledEventSchema>
export type OfferSentEvent = z.infer<typeof OfferSentEventSchema>
export type OfferAcceptedEvent = z.infer<typeof OfferAcceptedEventSchema>
export type OfferRejectedEvent = z.infer<typeof OfferRejectedEventSchema>
export type RecruitEvent = z.infer<typeof RecruitEventSchema>
