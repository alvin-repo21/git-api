/**
 * PayEzy Recruit — TypeScript Types
 *
 * These interfaces define the shape of all data used in the Recruit module.
 * They should mirror the Zod schemas in @payezy/contracts (backend).
 *
 * Rule: Never use `any`. Use `unknown` and narrow. Use these types everywhere.
 */

// ── Enums ─────────────────────────────────────────────────────────────────────

export type CandidateStatus =
  | 'NEW'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'OFFER'
  | 'HIRED'
  | 'REJECTED'
  | 'WITHDRAWN';

export type JobStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'CLOSED';

export type InterviewType = 'PHONE_SCREEN' | 'VIDEO' | 'ONSITE' | 'TECHNICAL' | 'PANEL';

// Role types are now imported from @payezy/contracts
// e.g. import { RecruitRole } from '@payezy/contracts'

// ── Core Entities ─────────────────────────────────────────────────────────────

export interface JobPosting {
  id: string;
  tenantId: string;
  title: string;
  department: string;
  location: string;
  type: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'TEMPORARY';
  status: JobStatus;
  description: string;
  requirements?: string[];
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: 'GBP' | 'EUR' | 'USD';
  applicationCount: number;
  vacancies?: number;
  createdAt: string; // ISO 8601
  updatedAt: string;
  closingDate?: string;
  hiringManagerId: string;
  viewCount?: number | undefined;
  boardsCount?: number | undefined;
  publishedOn?: string[] | undefined;
  publishedAt?: string | undefined;
  workModel?: string | undefined;
  experienceLevel?: string | undefined;
  departmentId?: string | undefined;
}

export interface Candidate {
  id: string;
  tenantId: string;
  jobId: string;
  firstName: string;
  lastName: string;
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

export type ApplicationStage =
  | 'new'
  | 'screening'
  | 'assessment'
  | 'panel_interview'
  | 'stakeholder_review'
  | 'reference_check'
  | 'offer'
  | 'hired'
  | 'rejected'
  | 'withdrawn';

export interface Application {
  id: string;
  candidateId: string;
  jobId: string;
  stage: ApplicationStage;
  appliedAt: string;
  updatedAt: string;
  notes?: string;
  rejectionReason?: string;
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

// ── Job Stats (KPI cards) ────────────────────────────────────────────────────

export interface JobStats {
  activeJobs: number;
  draftJobs: number;
  totalApplicants: number;
  avgDaysOpen: number;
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

export interface PipelineFunnelData {
  stage: string;
  count: number;
  conversionRate: number; // Percentage from previous stage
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
