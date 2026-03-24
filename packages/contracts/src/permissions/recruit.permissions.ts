// Closed set of recruit permission keys.
// API rejects unknown permission keys before any DB write (CLAUDE.md guardrail).
// Used in @RequirePermission() decorator and CASL ability builder.

export const RECRUIT_PERMISSIONS = {
  // Job Postings
  JOB_POSTING_CREATE: 'recruit:job_posting:create',
  JOB_POSTING_READ: 'recruit:job_posting:read',
  JOB_POSTING_UPDATE: 'recruit:job_posting:update',
  JOB_POSTING_DELETE: 'recruit:job_posting:delete',
  JOB_POSTING_PUBLISH: 'recruit:job_posting:publish',

  // Candidates
  CANDIDATE_CREATE: 'recruit:candidate:create',
  CANDIDATE_READ: 'recruit:candidate:read',
  CANDIDATE_UPDATE: 'recruit:candidate:update',
  CANDIDATE_DELETE: 'recruit:candidate:delete',

  // Applications
  APPLICATION_CREATE: 'recruit:application:create',
  APPLICATION_READ: 'recruit:application:read',
  APPLICATION_UPDATE: 'recruit:application:update',

  // Interview Schedules
  INTERVIEW_CREATE: 'recruit:interview:create',
  INTERVIEW_READ: 'recruit:interview:read',
  INTERVIEW_UPDATE: 'recruit:interview:update',
  INTERVIEW_CANCEL: 'recruit:interview:cancel',
  INTERVIEW_SCORECARD: 'recruit:interview:scorecard',

  // Offer Letters
  OFFER_CREATE: 'recruit:offer:create',
  OFFER_READ: 'recruit:offer:read',
  OFFER_UPDATE: 'recruit:offer:update',
  OFFER_APPROVE: 'recruit:offer:approve',
  OFFER_SEND: 'recruit:offer:send',
  OFFER_WITHDRAW: 'recruit:offer:withdraw',

  // Observability / internal operations
  SETTINGS_READ: 'recruit:settings:read',

  // GDPR & Compliance — company admin operations only
  GDPR_EXPORT_REQUEST: 'recruit:gdpr:export_request',
  GDPR_EXPORT_STATUS: 'recruit:gdpr:export_status',
  GDPR_CANDIDATE_ERASE: 'recruit:gdpr:candidate_erase',
} as const

export type RecruitPermission = (typeof RECRUIT_PERMISSIONS)[keyof typeof RECRUIT_PERMISSIONS]
