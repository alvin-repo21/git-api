/**
 * PE-261 — integration-feature-flags.ts tests.
 *
 * Confirms the Jira AC "Only Job Boards / Calendar / Video tabs are visible
 * in v1" by checking visibleCategories() with each env-flag combination.
 *
 * Note: integration-feature-flags reads process.env at the top of each call
 * (NOT at module init), so each test can mutate process.env freely.
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { visibleCategories } from '../integration-feature-flags';

const FLAG_VARS = [
  'NEXT_PUBLIC_FEATURE_INTEGRATIONS_COMMUNICATION',
  'NEXT_PUBLIC_FEATURE_INTEGRATIONS_EMAIL',
  'NEXT_PUBLIC_FEATURE_INTEGRATIONS_BG_CHECK',
  'NEXT_PUBLIC_FEATURE_INTEGRATIONS_ASSESSMENT',
  'NEXT_PUBLIC_FEATURE_INTEGRATIONS_HRIS',
] as const;

describe('visibleCategories', () => {
  const original: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const v of FLAG_VARS) {
      original[v] = process.env[v];
      delete process.env[v];
    }
  });

  afterEach(() => {
    for (const v of FLAG_VARS) {
      if (original[v] === undefined) delete process.env[v];
      else process.env[v] = original[v];
    }
  });

  it('defaults: only Job Boards / Calendar / Video are visible (Jira AC)', () => {
    expect(visibleCategories()).toEqual(['JOB_BOARD', 'CALENDAR', 'VIDEO']);
  });

  it.each([
    ['NEXT_PUBLIC_FEATURE_INTEGRATIONS_COMMUNICATION', 'COMMUNICATION'],
    ['NEXT_PUBLIC_FEATURE_INTEGRATIONS_EMAIL', 'EMAIL'],
    ['NEXT_PUBLIC_FEATURE_INTEGRATIONS_BG_CHECK', 'BACKGROUND_CHECK'],
    ['NEXT_PUBLIC_FEATURE_INTEGRATIONS_ASSESSMENT', 'ASSESSMENT'],
    ['NEXT_PUBLIC_FEATURE_INTEGRATIONS_HRIS', 'HRIS_PAYROLL'],
  ])('%s=true → adds %s', (flag, expected) => {
    process.env[flag] = 'true';
    expect(visibleCategories()).toContain(expected);
  });

  it('all flags on → every category visible', () => {
    for (const v of FLAG_VARS) process.env[v] = 'true';
    expect(visibleCategories()).toEqual([
      'JOB_BOARD',
      'CALENDAR',
      'VIDEO',
      'COMMUNICATION',
      'EMAIL',
      'BACKGROUND_CHECK',
      'ASSESSMENT',
      'HRIS_PAYROLL',
    ]);
  });

  it('flag set to anything other than "true" is treated as off', () => {
    process.env['NEXT_PUBLIC_FEATURE_INTEGRATIONS_COMMUNICATION'] = 'false';
    process.env['NEXT_PUBLIC_FEATURE_INTEGRATIONS_EMAIL'] = '1';
    expect(visibleCategories()).toEqual(['JOB_BOARD', 'CALENDAR', 'VIDEO']);
  });
});
