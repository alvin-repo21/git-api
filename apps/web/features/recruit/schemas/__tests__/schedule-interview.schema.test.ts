import { describe, it, expect } from 'vitest';

import { scheduleInterviewSchema } from '../schedule-interview.schema';

// Minimal valid MANUAL-mode payload: VIDEO is not an event type, so one interviewer
// is required; MANUAL mode requires date + startTime.
const base = {
  scheduleMode: 'MANUAL' as const,
  applicationId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  interviewType: 'VIDEO' as const,
  date: '2026-07-01',
  startTime: '10:00',
  interviewerIds: ['3fa85f64-5717-4562-b3fc-2c963f66afa6'],
};

function titleError(value: unknown): string | undefined {
  const result = scheduleInterviewSchema.safeParse({ ...base, title: value });
  if (result.success) return undefined;
  return result.error.issues.find((i) => i.path[0] === 'title')?.message;
}

describe('scheduleInterviewSchema — title', () => {
  it('accepts an omitted title', () => {
    expect(scheduleInterviewSchema.safeParse(base).success).toBe(true);
  });

  it.each(['', '   ', 'Round 2: Design', 'Tech Screen — Backend', '技术面试', 'Cyfweliad Llŷn'])(
    'accepts %j',
    (value) => {
      expect(titleError(value)).toBeUndefined();
    },
  );

  it.each(['@#$%', '!!!', '----'])('rejects content-free title %j', (value) => {
    expect(titleError(value)).toBe('Title must contain at least one letter or number');
  });
});
