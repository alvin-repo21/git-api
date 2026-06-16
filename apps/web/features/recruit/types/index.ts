/**
 * PayEzy Recruit — TypeScript Types
 *
 * Feature-specific types live here. Contract types (enums, schemas, DTO shapes
 * shared with the API) must be imported directly from `@payezy/contracts`.
 *
 * Rule: Never use `any`. Use `unknown` and narrow. Use these types everywhere.
 */

import type { WorkModel, ExperienceLevel, JobType, SalaryPeriod } from '@payezy/contracts';
import type { ApplicantListItem } from '../api/applicants';

export type HiringTeamRole = 'HIRING_MANAGER' | 'RECRUITER' | 'INTERVIEWER' | 'OBSERVER';

export type HiringTeamMemberResponse = {
  userId: string;
  role: HiringTeamRole;
  fullName: string | null;
};

// ── Enums ─────────────────────────────────────────────────────────────────────

export type CandidateStatus =
  | 'NEW'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'OFFER'
  | 'HIRED'
  | 'REJECTED'
  | 'WITHDRAWN';

/**
 * UI-layer job status.
 * 'ACTIVE' is the UI name for 'PUBLISHED' (the backend value).
 * mapJob() translates between them on read; toApiBody() on write.
 */
export type JobStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'CLOSED' | 'ARCHIVED';

export type InterviewType = 'PHONE_SCREEN' | 'VIDEO' | 'ONSITE' | 'TECHNICAL' | 'PANEL';

// ── Core Entities ─────────────────────────────────────────────────────────────

export interface JobPosting {
  id: string;
  tenantId: string;
  title: string;
  // Display name — populated from departmentName in API response
  department: string;
  departmentId?: string | null;
  location: string;
  type: JobType;
  workModel?: WorkModel | null;
  experienceLevel?: ExperienceLevel | null;
  status: JobStatus;
  description: string;
  requirements?: string | null;
  benefits?: string | null;
  headcount?: number;
  isConfidential?: boolean;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryCurrency: 'GBP' | 'EUR' | 'USD';
  salaryPeriod?: SalaryPeriod | null;
  requireCoverLetter?: boolean;
  rightToWorkCheck?: boolean;
  remoteEligible?: boolean;
  gdprConsent?: boolean;
  equalOpportunityStatement?: string | null;
  publishToCareersPage?: boolean;
  internalNotes?: string | null;
  jobBoards?: string[];
  screeningQuestions?: Array<{ id: string; question: string; type: string; required: boolean; options?: string[] }>;
  hiringTeam?: Array<HiringTeamMemberResponse>;
  applicationCount: number;
  vacancies?: number;
  viewCount?: number;
  boardsCount?: number;
  publishedOn?: string[];
  publishedAt?: string | null;
  hiringManagerId?: string | null;
  createdAt: string; // ISO 8601
  updatedAt: string;
  closingDate?: string | null;
}

export interface Application {
  id: string;
  candidateId: string;
  jobPostingId: string;
  branchId: string;
  status: string;
  stage: string;
  coverLetterS3Key?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Candidate {
  id: string;
  tenantId: string;
  jobId: string;
  firstName: string;
  lastName: string;
  middleName?: string | null;
  email: string;
  phone?: string;
  avatarUrl?: string;
  status: CandidateStatus;
  cvUrl?: string;
  linkedInUrl?: string;
  source: 'LINKEDIN' | 'INDEED' | 'REFERRAL' | 'DIRECT' | 'AGENCY' | 'OTHER';
  rating?: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  appliedAt: string; // ISO 8601
  updatedAt: string;
  assignedTo?: string; // userId
}

export interface PipelineStage {
  id: string;
  name: string;
  order: number;
  colour: string;
  candidateCount: number;
}

export interface Interview {
  id: string;
  candidateId: string;
  jobId: string;
  type: InterviewType;
  scheduledAt: string; // ISO 8601
  durationMinutes: number;
  interviewerIds: string[];
  location?: string;
  meetingUrl?: string;
  notes?: string;
  outcome?: 'PASS' | 'FAIL' | 'PENDING';
}

export interface TeamMember {
  id: string;
  tenantId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  avatarUrl?: string;
  department?: string;
}

// ── API Response Wrappers ─────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  statusCode: number;
  message: string;
  code: string; // Machine-readable error code (e.g. 'CANDIDATE_NOT_FOUND')
  details?: {
    fieldErrors?: Record<string, string[]>;
    formErrors?: string[];
  };
}

// ── Dashboard / Analytics ─────────────────────────────────────────────────────

export interface RecruitmentKpis {
  activeJobs: number;
  totalApplications: number;
  interviewsThisWeek: number;
  offersExtended: number;
  timeToHireAvgDays: number;
  offerAcceptanceRate: number;
}

// ── Pipeline ──────────────────────────────────────────────────────────────────

// PE-310 universal 12-stage pipeline.
export interface StageCounts {
  APPLIED: number;
  SCREENING: number;
  SENT_TO_CLIENT: number;
  INTERVIEW: number;
  REFERENCE_CHECK: number;
  TRAINING: number;
  DBS: number;
  STAGE_2_COMPLIANCE: number;
  CLIENT_INTERVIEW: number;
  OFFER: number;
  HIRED: number;
  REJECTED: number;
  WITHDRAWN: number;
}

export interface JobApplicantsResult {
  total: number;
  stageCounts: StageCounts;
}

export interface PipelineStageCount {
  key: string;
  label: string;
  count: number;
  hex: string;
  border: string;
  bg: string;
}

// ── Filter / Sort State ───────────────────────────────────────────────────────

export interface JobFilters {
  search: string;
  status: JobStatus | 'ALL';
  department: string | 'ALL';
  location: string | 'ALL';
  sortBy: 'createdAt' | 'title' | 'applicationCount';
  sortOrder: 'asc' | 'desc';
}

export interface CandidateFilters {
  search: string;
  status: CandidateStatus | 'ALL';
  source: Candidate['source'] | 'ALL';
  rating: number | 'ALL';
  sortBy: 'appliedAt' | 'lastName' | 'rating';
  sortOrder: 'asc' | 'desc';
}

// ── Reference Data ───────────────────────────────────────────────────────

export interface RefDepartment {
  id: string;
  name: string;
  isActive: boolean;
}

export interface RefLocation {
  id: string;
  name: string;
  isActive: boolean;
}

// ── Applicants List Grouping ───────────────────────────────────────────────

export type GroupedApplicantRow =
  | { type: 'single'; application: ApplicantListItem }
  | {
      type: 'grouped';
      candidateId: string;
      candidate: ApplicantListItem;
      applications: ApplicantListItem[];
    };
