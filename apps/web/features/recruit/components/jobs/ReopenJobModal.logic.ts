export type Scenario = 'optional' | 'mandatory-equal' | 'mandatory-exceeded';

export function getScenario(headcount: number, hiredCount: number): Scenario {
  if (headcount > hiredCount) return 'optional';
  if (headcount === hiredCount) return 'mandatory-equal';
  return 'mandatory-exceeded';
}

export function validate(value: string, scenario: Scenario, hiredCount: number): string {
  const trimmed = value.trim();
  if (!trimmed) return 'Please enter a valid headcount.';
  const num = Number(trimmed);
  if (!Number.isInteger(num) || num < 1) return 'Please enter a valid headcount.';
  if (scenario !== 'optional' && num <= hiredCount) {
    return 'Headcount must be greater than the current hired count to reopen this job.';
  }
  return '';
}
