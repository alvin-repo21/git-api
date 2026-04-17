import type { SubmitScorecard } from '@payezy/contracts';
import { apiClient } from './client';
import type {
  FullInterviewType,
  InterviewNotificationPrefs,
} from '../schemas/schedule-interview.schema';

// ── Types ────────────────────────────────────────────────────────────────────

export interface PendingFeedbackItem {
  interviewId: string;
  applicationId: string;
  candidateId: string;
  candidateFirstName: string;
  candidateLastName: string;
  jobPostingId: string;
  jobTitle: string;
  interviewType: string;
  completedAt: string;
  durationMinutes: number;
}

export interface InterviewDashboardActionsResponse {
  pendingFeedback: PendingFeedbackItem[];
  pendingFeedbackCount: number;
  offersAwaitingApproval: number;
}

export interface TeamMember {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

/**
 * Request body for POST /recruit/interviews (PE-64 schema).
 *
 * Defined locally until @payezy/contracts publishes the PE-64 additions.
 * Once published, replace with `CreateInterviewSchedule` from contracts.
 */
export interface CreateInterviewRequest {
  applicationId: string;
  interviewType: FullInterviewType;
  title?: string | undefined;
  scheduledAt: string;
  durationMinutes?: number | undefined;
  location?: string | undefined;
  meetingUrl?: string | undefined;
  interviewerIds: string[];
  interviewerEmails?: string[] | undefined;
  notes?: string | undefined;
  round?: number | undefined;
  scorecardTemplateKey?: FullInterviewType | undefined;
  notifications?: InterviewNotificationPrefs | undefined;
  generateSelfScheduleLink?: boolean | undefined;
  // PE-155: Self-schedule availability config
  selfScheduleAvailableFrom?: string | undefined;
  selfScheduleAvailableUntil?: string | undefined;
  selfScheduleAvailableDays?: string[] | undefined;
  selfScheduleMessage?: string | undefined;
}

export interface InterviewScheduleResult {
  id: string;
  branchId: string;
  applicationId: string;
  interviewType: string;
  title?: string | null;
  status: string;
  scheduledAt: string;
  durationMinutes: number;
  interviewerIds: string[];
  location?: string;
  meetingUrl?: string;
  notes?: string;
  round: number;
  scorecardTemplateKey?: string | null;
  notifications?: InterviewNotificationPrefs | null;
  selfScheduleToken?: string | null;
  selfScheduleExpiresAt?: string | null;
  // PE-155: Self-schedule availability
  selfScheduleAvailableFrom?: string | null;
  selfScheduleAvailableUntil?: string | null;
  selfScheduleAvailableDays?: string[] | null;
  selfScheduleMessage?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ScorecardSectionDef {
  key: string;
  label: string;
  weight: number;
  required: boolean;
}

// ── Dashboard ────────────────────────────────────────────────────────────────

export async function fetchInterviewDashboardActions(
  tenantId: string,
): Promise<InterviewDashboardActionsResponse> {
  return apiClient<InterviewDashboardActionsResponse>('/recruit/interviews/actions', { tenantId });
}

export interface SendReminderResponse {
  reminderId: string;
  sentToCount: number;
  sentAt: string;
  nextReminderAllowedAt: string;
}

export async function sendReminder(
  tenantId: string,
  interviewId: string,
): Promise<SendReminderResponse> {
  return apiClient<SendReminderResponse>(`/recruit/interviews/${interviewId}/remind`, {
    method: 'POST',
    body: {},
    tenantId,
  });
}

export async function submitScorecard(
  tenantId: string,
  interviewId: string,
  body: SubmitScorecard,
): Promise<void> {
  return apiClient<void>(`/recruit/interviews/${interviewId}/scorecard`, {
    method: 'POST',
    body,
    tenantId,
  });
}

export async function fetchScorecardTemplates(
  tenantId: string,
): Promise<Record<string, ScorecardSectionDef[]>> {
  return apiClient<Record<string, ScorecardSectionDef[]>>(
    '/recruit/interviews/scorecard-templates',
    { tenantId },
  );
}

// ── Schedule Interview ───────────────────────────────────────────────────────

export async function createInterview(
  tenantId: string,
  body: CreateInterviewRequest,
): Promise<InterviewScheduleResult> {
  return apiClient<InterviewScheduleResult>('/recruit/interviews', {
    method: 'POST',
    body,
    tenantId,
  });
}

export async function fetchTeamMembers(tenantId: string): Promise<TeamMember[]> {
  return apiClient<TeamMember[]>('/recruit/ref/team-members', { tenantId });
}
