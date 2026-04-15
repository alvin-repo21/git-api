import { apiClient } from './client';

// TODO: import from @payezy/contracts once the UI's linked dist is refreshed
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

// Mirrors SCORECARD_TEMPLATES from @payezy/contracts — keyed by InterviewType (uppercase)
export interface ScorecardSectionDefinition {
  key: string;
  label: string;
  weight: number;
  required: boolean;
}

export const SCORECARD_TEMPLATES: Record<string, ScorecardSectionDefinition[]> = {
  PHONE: [
    { key: 'communication', label: 'Communication', weight: 40, required: true },
    { key: 'culture_fit', label: 'Culture Fit', weight: 30, required: true },
    { key: 'role_understanding', label: 'Role Understanding', weight: 30, required: true },
  ],
  VIDEO: [
    { key: 'communication', label: 'Communication', weight: 35, required: true },
    { key: 'technical_depth', label: 'Technical Depth', weight: 35, required: true },
    { key: 'culture_fit', label: 'Culture Fit', weight: 30, required: true },
  ],
  IN_PERSON: [
    { key: 'communication', label: 'Communication', weight: 25, required: true },
    { key: 'technical_skills', label: 'Technical Skills', weight: 35, required: true },
    { key: 'problem_solving', label: 'Problem Solving', weight: 25, required: true },
    { key: 'culture_fit', label: 'Culture Fit', weight: 15, required: true },
  ],
  TECHNICAL: [
    { key: 'problem_solving', label: 'Problem Solving', weight: 30, required: true },
    { key: 'technical_skills', label: 'Technical Skills', weight: 40, required: true },
    { key: 'code_quality', label: 'Code Quality', weight: 20, required: false },
    { key: 'communication', label: 'Communication', weight: 10, required: true },
  ],
  PANEL: [
    { key: 'communication', label: 'Communication', weight: 20, required: true },
    { key: 'technical_skills', label: 'Technical Skills', weight: 30, required: true },
    { key: 'leadership', label: 'Leadership', weight: 25, required: true },
    { key: 'culture_fit', label: 'Culture Fit', weight: 25, required: true },
  ],
};

export type RecommendationValue = 'STRONG_HIRE' | 'HIRE' | 'NEUTRAL' | 'NO_HIRE' | 'STRONG_NO_HIRE';

export interface SubmitScorecardBody {
  overallRating: number;
  recommendation: RecommendationValue;
  sections?: Record<string, { rating?: number; notes?: string }>;
  notes?: string;
}

export async function fetchInterviewDashboardActions(
  tenantId: string,
): Promise<InterviewDashboardActionsResponse> {
  return apiClient<InterviewDashboardActionsResponse>('/recruit/interviews/actions', { tenantId });
}

export async function submitScorecard(
  tenantId: string,
  interviewId: string,
  body: SubmitScorecardBody,
): Promise<void> {
  return apiClient<void>(`/recruit/interviews/${interviewId}/scorecard`, {
    method: 'POST',
    body,
    tenantId,
  });
}
