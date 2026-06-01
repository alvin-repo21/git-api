import type {
  SendReminderResponse,
  SubmitScorecard,
  PendingFeedbackItem,
  InterviewDashboardActionsResponse,
  InterviewDashboardKpiResponse,
  InterviewDashboardItem,
  InterviewDashboardScheduleResponse,
  InterviewScheduleResponse,
  InterviewListQuery,
} from '@payezy/contracts';

export type { InterviewListQuery };
import { apiClient } from './client';
import type {
  FullInterviewType,
  InterviewNotificationPrefs,
} from '../schemas/schedule-interview.schema';

// ── Re-export contracts types for consumers of this module ───────────────────

export type {
  SendReminderResponse,
  SubmitScorecard,
  PendingFeedbackItem,
  InterviewDashboardActionsResponse,
  InterviewDashboardKpiResponse,
  InterviewDashboardItem,
  InterviewDashboardScheduleResponse,
  InterviewScheduleResponse,
};

// ── Local types (not in contracts) ───────────────────────────────────────────

export interface TeamMember {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

/**
 * Request body for POST /recruit/interviews (PE-64 schema).
 * Defined locally until @payezy/contracts publishes the PE-64 additions.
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

// ── Dashboard fetch functions ─────────────────────────────────────────────────

export async function fetchInterviewOverview(
  tenantId: string,
): Promise<InterviewDashboardKpiResponse> {
  return apiClient<InterviewDashboardKpiResponse>('/recruit/interviews/overview', { tenantId });
}

export async function fetchInterviewSchedule(
  tenantId: string,
): Promise<InterviewDashboardScheduleResponse> {
  return apiClient<InterviewDashboardScheduleResponse>('/recruit/interviews/schedule', { tenantId });
}

export async function fetchInterviewActions(
  tenantId: string,
): Promise<InterviewDashboardActionsResponse> {
  return apiClient<InterviewDashboardActionsResponse>('/recruit/interviews/actions', { tenantId });
}

export async function fetchInterviewDashboardActions(
  tenantId: string,
): Promise<InterviewDashboardActionsResponse> {
  return apiClient<InterviewDashboardActionsResponse>('/recruit/interviews/actions', { tenantId });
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

// PE-206: Mark a SCHEDULED interview as COMPLETED. Returns the updated row so
// the caller can drop it straight into TanStack Query's cache.
export async function completeInterview(
  tenantId: string,
  interviewId: string,
): Promise<InterviewScheduleResponse> {
  return apiClient<InterviewScheduleResponse>(`/recruit/interviews/${interviewId}/complete`, {
    method: 'POST',
    body: {},
    tenantId,
  });
}

// PE-369: Reschedule a SCHEDULED interview. Sends only the timing fields the
// dialog edits; the backend cascades the new time to every CONNECTED calendar
// and video integration that previously synced this interview.
export interface RescheduleInterviewBody {
  scheduledAt: string;
  durationMinutes: number;
}

export async function rescheduleInterview(
  tenantId: string,
  interviewId: string,
  body: RescheduleInterviewBody,
): Promise<InterviewScheduleResponse> {
  return apiClient<InterviewScheduleResponse>(`/recruit/interviews/${interviewId}`, {
    method: 'PUT',
    body,
    tenantId,
  });
}

// PE-369: Soft-cancel an interview (status -> CANCELLED, never hard-deleted).
// Returns 204 No Content. No body — apiClient omits Content-Type when body is
// undefined, which the backend requires for empty requests.
export async function cancelInterview(tenantId: string, interviewId: string): Promise<void> {
  return apiClient<void>(`/recruit/interviews/${interviewId}`, {
    method: 'DELETE',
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

export interface InterviewListPage {
  data: InterviewScheduleResponse[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

const INTERVIEW_PARAM_KEYS = [
  'limit','page','search','status','interviewType',
  'jobPostingId','scheduledFrom','scheduledTo','applicationId',
] as const;

async function fetchInterviewsRaw(
  tenantId: string,
  params?: InterviewListQuery,
): Promise<InterviewListPage> {
  const p = params as Record<string, unknown> | undefined;
  const qp = new URLSearchParams();
  INTERVIEW_PARAM_KEYS.forEach((k) => { if (p?.[k] != null) qp.set(k, String(p[k])); });
  const path = qp.toString() ? `/recruit/interviews?${qp.toString()}` : '/recruit/interviews';
  const res = await apiClient<InterviewListPage | InterviewScheduleResponse[]>(path, { tenantId });
  if (Array.isArray(res)) {
    return { data: res, meta: { total: res.length, page: 1, limit: res.length, totalPages: 1 } };
  }
  return res;
}

export async function fetchInterviewsPage(
  tenantId: string,
  params?: InterviewListQuery,
): Promise<InterviewListPage> {
  return fetchInterviewsRaw(tenantId, params);
}

export async function fetchAllInterviews(
  tenantId: string,
  params?: InterviewListQuery,
): Promise<InterviewScheduleResponse[]> {
  return fetchInterviewsRaw(tenantId, params).then((r) => r.data);
}

/** Lightweight count-only call — fetches limit=1 and reads meta.total. */
export async function fetchInterviewCount(
  tenantId: string,
  status?: string,
): Promise<number> {
  const qp = new URLSearchParams({ limit: '1', page: '1' });
  if (status) qp.set('status', status);
  const res = await apiClient<InterviewListPage | InterviewScheduleResponse[]>(
    `/recruit/interviews?${qp.toString()}`,
    { tenantId },
  );
  return Array.isArray(res) ? res.length : (res.meta?.total ?? 0);
}

