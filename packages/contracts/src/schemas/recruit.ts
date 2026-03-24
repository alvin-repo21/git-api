import { z } from 'zod'

import { PaginationQuerySchema } from '../types/pagination'

// ── Enums ─────────────────────────────────────────────────────────────────────

export const JobStatusSchema = z.enum(['DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED'])
export type JobStatus = z.infer<typeof JobStatusSchema>

export const JobTypeSchema = z.enum([
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'TEMPORARY',
  'INTERNSHIP',
])
export type JobType = z.infer<typeof JobTypeSchema>

export const ApplicationStatusSchema = z.enum([
  'APPLIED',
  'SCREENING',
  'INTERVIEW',
  'OFFER',
  'HIRED',
  'REJECTED',
  'WITHDRAWN',
])
export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>

export const CandidateSourceSchema = z.enum([
  'DIRECT',
  'LINKEDIN',
  'INDEED',
  'REFERRAL',
  'AGENCY',
  'OTHER',
])
export type CandidateSource = z.infer<typeof CandidateSourceSchema>

export const InterviewTypeSchema = z.enum(['PHONE', 'VIDEO', 'IN_PERSON', 'TECHNICAL', 'PANEL'])
export type InterviewType = z.infer<typeof InterviewTypeSchema>

export const InterviewStatusSchema = z.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'])
export type InterviewStatus = z.infer<typeof InterviewStatusSchema>

export const OfferStatusSchema = z.enum([
  'DRAFT',
  'SENT',
  'ACCEPTED',
  'DECLINED',
  'WITHDRAWN',
  'EXPIRED',
])
export type OfferStatus = z.infer<typeof OfferStatusSchema>

// ── Salary pattern ────────────────────────────────────────────────────────────
// Stored as string end-to-end to avoid IEEE 754 float errors (CLAUDE.md rule).
// Regex allows up to 4 decimal places (matches NUMERIC(12,4) DB column).

const SalaryAmountSchema = z.string().regex(/^\d+(\.\d{1,4})?$/, {
  message: 'Salary must be a numeric string (e.g. "35000" or "35000.0000")',
})

// ── Job Postings ──────────────────────────────────────────────────────────────

export const CreateJobPostingSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1),
  jobType: JobTypeSchema,
  location: z.string().min(1).max(200),
  salaryMin: SalaryAmountSchema,
  salaryMax: SalaryAmountSchema,
  currency: z.string().length(3).default('GBP'),
  closingDate: z.string().datetime().optional(),
  vacancies: z.number().int().positive().default(1),
  status: JobStatusSchema.default('DRAFT'),
})

export type CreateJobPosting = z.infer<typeof CreateJobPostingSchema>

export const UpdateJobPostingSchema = CreateJobPostingSchema.partial()

export type UpdateJobPosting = z.infer<typeof UpdateJobPostingSchema>

export const JobPostingResponseSchema = CreateJobPostingSchema.required().extend({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  createdById: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export type JobPostingResponse = z.infer<typeof JobPostingResponseSchema>

// ── Job List Item (includes computed fields for dashboard) ───────────────────

export const JobListItemResponseSchema = JobPostingResponseSchema.extend({
  totalApplicants: z.number().int().nonnegative(),
  departmentName: z.string().nullable(),
})

export type JobListItemResponse = z.infer<typeof JobListItemResponseSchema>

// ── Job Stats (KPI cards) ────────────────────────────────────────────────────

export const JobStatsResponseSchema = z.object({
  activeJobs: z.number().int().nonnegative(),
  draftJobs: z.number().int().nonnegative(),
  totalApplicants: z.number().int().nonnegative(),
  avgDaysOpen: z.number().nonnegative(),
})

export type JobStatsResponse = z.infer<typeof JobStatsResponseSchema>

// ── Candidates ────────────────────────────────────────────────────────────────

export const CreateCandidateSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().max(20).optional(),
  source: CandidateSourceSchema,
  cvS3Key: z.string().optional(),
  notes: z.string().optional(),
})

export type CreateCandidate = z.infer<typeof CreateCandidateSchema>

export const UpdateCandidateSchema = CreateCandidateSchema.partial()

export type UpdateCandidate = z.infer<typeof UpdateCandidateSchema>

export const CandidateResponseSchema = CreateCandidateSchema.required({
  firstName: true,
  lastName: true,
  email: true,
  source: true,
}).extend({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  phone: z.string().max(20).optional(),
  cvS3Key: z.string().optional(),
  coverLetterKey: z.string().optional(),
  notes: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export type CandidateResponse = z.infer<typeof CandidateResponseSchema>

// ── Applications ──────────────────────────────────────────────────────────────

export const CreateApplicationSchema = z.object({
  candidateId: z.string().uuid(),
  jobPostingId: z.string().uuid(),
  coverLetterS3Key: z.string().optional(),
  status: ApplicationStatusSchema.default('APPLIED'),
  notes: z.string().optional(),
})

export type CreateApplication = z.infer<typeof CreateApplicationSchema>

export const UpdateApplicationSchema = z.object({
  status: ApplicationStatusSchema.optional(),
  notes: z.string().optional(),
})

export type UpdateApplication = z.infer<typeof UpdateApplicationSchema>

export const ApplicationResponseSchema = CreateApplicationSchema.required({
  candidateId: true,
  jobPostingId: true,
  status: true,
}).extend({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  coverLetterS3Key: z.string().optional(),
  notes: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export type ApplicationResponse = z.infer<typeof ApplicationResponseSchema>

// ── Interview Schedules ───────────────────────────────────────────────────────

export const CreateInterviewScheduleSchema = z.object({
  applicationId: z.string().uuid(),
  interviewType: InterviewTypeSchema,
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().positive().default(60),
  location: z.string().max(500).optional(),
  meetingUrl: z.string().url().optional(),
  interviewerIds: z.array(z.string().uuid()).min(1),
  notes: z.string().optional(),
})

export type CreateInterviewSchedule = z.infer<typeof CreateInterviewScheduleSchema>

export const UpdateInterviewScheduleSchema = z.object({
  status: InterviewStatusSchema.optional(),
  scheduledAt: z.string().datetime().optional(),
  durationMinutes: z.number().int().positive().optional(),
  location: z.string().max(500).optional(),
  meetingUrl: z.string().url().optional(),
  interviewerIds: z.array(z.string().uuid()).min(1).optional(),
  notes: z.string().optional(),
  feedback: z.string().optional(),
})

export type UpdateInterviewSchedule = z.infer<typeof UpdateInterviewScheduleSchema>

export const InterviewScheduleResponseSchema = CreateInterviewScheduleSchema.required({
  applicationId: true,
  interviewType: true,
  scheduledAt: true,
  interviewerIds: true,
}).extend({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  durationMinutes: z.number().int().positive(),
  status: InterviewStatusSchema,
  location: z.string().max(500).optional(),
  meetingUrl: z.string().url().optional(),
  notes: z.string().optional(),
  feedback: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export type InterviewScheduleResponse = z.infer<typeof InterviewScheduleResponseSchema>

// ── Offer Letters ─────────────────────────────────────────────────────────────

export const CreateOfferLetterSchema = z.object({
  applicationId: z.string().uuid(),
  salary: SalaryAmountSchema,
  currency: z.string().length(3).default('GBP'),
  startDate: z.string().datetime(),
  expiresAt: z.string().datetime(),
  contractType: JobTypeSchema,
  documentS3Key: z.string().optional(),
  notes: z.string().optional(),
})

export type CreateOfferLetter = z.infer<typeof CreateOfferLetterSchema>

export const UpdateOfferLetterSchema = z.object({
  status: OfferStatusSchema.optional(),
  salary: SalaryAmountSchema.optional(),
  startDate: z.string().datetime().optional(),
  expiresAt: z.string().datetime().optional(),
  documentS3Key: z.string().optional(),
  notes: z.string().optional(),
})

export type UpdateOfferLetter = z.infer<typeof UpdateOfferLetterSchema>

export const OfferLetterResponseSchema = CreateOfferLetterSchema.required({
  applicationId: true,
  salary: true,
  startDate: true,
  expiresAt: true,
  contractType: true,
}).extend({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  currency: z.string().length(3),
  status: OfferStatusSchema,
  documentS3Key: z.string().optional(),
  notes: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export type OfferLetterResponse = z.infer<typeof OfferLetterResponseSchema>

// ── List Query Schemas ────────────────────────────────────────────────────────

export const JobListQuerySchema = PaginationQuerySchema.extend({
  status: JobStatusSchema.optional(),
  jobType: JobTypeSchema.optional(),
  branchId: z.string().uuid().optional(),
  search: z.string().min(2).optional(),
  departmentId: z.string().uuid().optional(),
})
export type JobListQuery = z.infer<typeof JobListQuerySchema>

export const CandidateListQuerySchema = PaginationQuerySchema.extend({
  search: z.string().optional(),
  source: CandidateSourceSchema.optional(),
  jobPostingId: z.string().uuid().optional(),
})
export type CandidateListQuery = z.infer<typeof CandidateListQuerySchema>

export const ApplicationListQuerySchema = PaginationQuerySchema.extend({
  jobPostingId: z.string().uuid().optional(),
  candidateId: z.string().uuid().optional(),
  status: ApplicationStatusSchema.optional(),
})
export type ApplicationListQuery = z.infer<typeof ApplicationListQuerySchema>

export const InterviewListQuerySchema = PaginationQuerySchema.extend({
  applicationId: z.string().uuid().optional(),
  scheduledFrom: z.string().datetime().optional(),
  scheduledTo: z.string().datetime().optional(),
})
export type InterviewListQuery = z.infer<typeof InterviewListQuerySchema>

export const OfferListQuerySchema = PaginationQuerySchema.extend({
  applicationId: z.string().uuid().optional(),
  status: OfferStatusSchema.optional(),
})
export type OfferListQuery = z.infer<typeof OfferListQuerySchema>

// ── Scorecard ─────────────────────────────────────────────────────────────────

export const SubmitScorecardSchema = z.object({
  overallRating: z.number().int().min(1).max(5),
  recommendation: z.enum(['STRONG_HIRE', 'HIRE', 'NEUTRAL', 'NO_HIRE', 'STRONG_NO_HIRE']),
  sections: z
    .record(
      z.object({
        rating: z.number().int().min(1).max(5).optional(),
        notes: z.string().optional(),
      }),
    )
    .optional(),
  notes: z.string().optional(),
})
export type SubmitScorecard = z.infer<typeof SubmitScorecardSchema>

// ── Offer Response ────────────────────────────────────────────────────────────

export const RespondToOfferSchema = z.object({
  decision: z.enum(['ACCEPTED', 'DECLINED']),
  reason: z.string().optional(),
})
export type RespondToOffer = z.infer<typeof RespondToOfferSchema>

// ── Storage / Presigned URLs ──────────────────────────────────────────────────

export const PresignedUrlResponseSchema = z.object({
  url: z.string().url(),
  expiresAt: z.string().datetime(),
})
export type PresignedUrlResponse = z.infer<typeof PresignedUrlResponseSchema>

// ── GDPR ──────────────────────────────────────────────────────────────────────

export const GdprExportRequestSchema = z
  .object({
    subjectEmail: z.string().email().optional(),
    candidateId: z.string().uuid().optional(),
  })
  .refine((d) => d.subjectEmail !== undefined || d.candidateId !== undefined, {
    message: 'Either subjectEmail or candidateId must be provided',
  })
export type GdprExportRequest = z.infer<typeof GdprExportRequestSchema>

export const GdprExportJobStatusSchema = z.object({
  jobId: z.string(),
  status: z.enum(['PENDING', 'COMPLETE', 'FAILED']),
  downloadUrl: z.string().url().optional(),
  expiresAt: z.string().datetime().optional(),
  failureReason: z.string().optional(),
})
export type GdprExportJobStatus = z.infer<typeof GdprExportJobStatusSchema>
