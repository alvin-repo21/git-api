import type { ApplicantDetailResponse, TimelineItem } from '@payezy/contracts';

export const MOCK_STAGE_CHANGE_ITEM: TimelineItem = {
  id: 'timeline-stage-001',
  kind: 'stage_change',
  activityType: null,
  description: 'Stage changed from start to Screening',
  fromStage: null,
  toStage: 'SCREENING',
  actorId: 'actor-uuid-001',
  metadata: null,
  occurredAt: '2026-01-15T10:00:00.000Z',
  notes: null,
};

export const MOCK_ACTIVITY_ITEM: TimelineItem = {
  id: 'timeline-activity-001',
  kind: 'activity',
  activityType: 'CV_UPLOADED',
  description: 'CV uploaded by candidate',
  fromStage: null,
  toStage: null,
  actorId: 'actor-uuid-002',
  metadata: { fileName: 'cv.pdf' },
  occurredAt: '2026-01-14T09:00:00.000Z',
  notes: 'Reviewed and approved',
};

const BASE_CANDIDATE: ApplicantDetailResponse['candidate'] = {
  id: 'candidate-uuid-001',
  branchId: 'branch-uuid-001',
  firstName: 'Jane',
  lastName: 'Doe',
  middleName: null,
  email: 'jane@example.com',
  source: 'DIRECT',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const BASE_APPLICATION: ApplicantDetailResponse['application'] = {
  id: 'app-uuid-001',
  jobPostingId: 'job-uuid-001',
  jobTitle: 'Software Engineer',
  status: 'SCREENING',
  source: 'DIRECT',
  appliedAt: '2026-01-10T08:00:00.000Z',
  daysInPipeline: 5,
  currentStageEnteredAt: '2026-01-12T10:00:00.000Z',
};

export const BASE_APPLICANT_DETAIL: ApplicantDetailResponse = {
  candidate: BASE_CANDIDATE,
  application: BASE_APPLICATION,
  timeline: [MOCK_STAGE_CHANGE_ITEM, MOCK_ACTIVITY_ITEM],
  hasMoreActivities: false,
  communications: [],
  interviews: [],
  scorecards: [],
};
