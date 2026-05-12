/**
 * PE-261 — Category visibility flags for Settings → Integrations.
 *
 * v1 ships only Job Boards / Calendar / Video. The remaining categories
 * (Communication, Email, Background Checks, Assessments, HRIS & Payroll)
 * are declared in @payezy/contracts but render only when their corresponding
 * NEXT_PUBLIC_FEATURE_INTEGRATIONS_* env var is `'true'` at build time.
 *
 * Defaults off → satisfies the Jira AC "Only Job Boards / Calendar / Video
 * tabs are visible in v1".
 */

import type { IntegrationCategory } from '@payezy/contracts';

export const ALWAYS_ON_CATEGORIES: readonly IntegrationCategory[] = [
  'JOB_BOARD',
  'CALENDAR',
  'VIDEO',
] as const;

export const CATEGORY_LABELS: Record<IntegrationCategory, string> = {
  JOB_BOARD: 'Job Boards',
  CALENDAR: 'Calendar',
  VIDEO: 'Video',
  COMMUNICATION: 'Communication',
  EMAIL: 'Email',
  BACKGROUND_CHECK: 'Background Checks',
  ASSESSMENT: 'Assessments',
  HRIS_PAYROLL: 'HRIS & Payroll',
};

/**
 * Returns the categories that should render in the tab strip + card grid for
 * this build. Always includes Job Boards / Calendar / Video; the rest opt-in
 * via NEXT_PUBLIC_FEATURE_INTEGRATIONS_<NAME>=true.
 *
 * Reading process.env is safe at module level in Next.js — these are inlined
 * at build time.
 */
export function visibleCategories(): IntegrationCategory[] {
  const extras: IntegrationCategory[] = [];
  if (process.env['NEXT_PUBLIC_FEATURE_INTEGRATIONS_COMMUNICATION'] === 'true')
    extras.push('COMMUNICATION');
  if (process.env['NEXT_PUBLIC_FEATURE_INTEGRATIONS_EMAIL'] === 'true') extras.push('EMAIL');
  if (process.env['NEXT_PUBLIC_FEATURE_INTEGRATIONS_BG_CHECK'] === 'true')
    extras.push('BACKGROUND_CHECK');
  if (process.env['NEXT_PUBLIC_FEATURE_INTEGRATIONS_ASSESSMENT'] === 'true') extras.push('ASSESSMENT');
  if (process.env['NEXT_PUBLIC_FEATURE_INTEGRATIONS_HRIS'] === 'true') extras.push('HRIS_PAYROLL');
  return [...ALWAYS_ON_CATEGORIES, ...extras];
}
