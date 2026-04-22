import type { TeamMemberAccessLevel } from '@payezy/contracts';

/**
 * Display labels for the team-member access_level enum.
 * The closed set of four enum values is: ADMIN / HR_MANAGER / RECRUITER / HIRING_MANAGER.
 */
export const ACCESS_LEVEL_LABELS: Record<TeamMemberAccessLevel, string> = {
  ADMIN: 'Admin',
  HR_MANAGER: 'HR Manager',
  RECRUITER: 'Recruiter',
  HIRING_MANAGER: 'Hiring Manager',
};

export const ACCESS_LEVEL_DESCRIPTIONS: Record<TeamMemberAccessLevel, string> = {
  ADMIN: 'Full access — all features, compliance, team management',
  HR_MANAGER: 'All recruitment features; cannot manage team or compliance',
  RECRUITER: 'Day-to-day recruiting access on assigned jobs',
  HIRING_MANAGER: 'Submit scorecards for assigned interviews; read-only elsewhere',
};

export const ACCESS_LEVEL_OPTIONS: Array<{
  value: TeamMemberAccessLevel;
  label: string;
  description: string;
}> = (Object.keys(ACCESS_LEVEL_LABELS) as TeamMemberAccessLevel[]).map((value) => ({
  value,
  label: ACCESS_LEVEL_LABELS[value],
  description: ACCESS_LEVEL_DESCRIPTIONS[value],
}));

export function accessLevelLabel(value: TeamMemberAccessLevel | string): string {
  return ACCESS_LEVEL_LABELS[value as TeamMemberAccessLevel] ?? value;
}
