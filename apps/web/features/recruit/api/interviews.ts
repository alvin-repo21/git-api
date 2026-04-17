import { type SubmitScorecard } from '@payezy/contracts';
import { apiClient } from './client';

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
