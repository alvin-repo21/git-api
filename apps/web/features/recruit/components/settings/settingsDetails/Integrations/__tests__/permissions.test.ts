/**
 * PE-261 — permissions.ts tests.
 *
 * Mirrors the PE-260 backfill seed exactly. If the seed changes in a future
 * story, this test should fail loudly — the UI's role check must stay in
 * sync with the server-side guard.
 */

import { describe, expect, it } from 'vitest';

import { hasIntegrationsManage, hasIntegrationsRead } from '../permissions';

describe('integrations permissions', () => {
  describe('hasIntegrationsRead', () => {
    it.each([
      ['admin', false, true],
      ['manager', false, true],
      ['recruiter', false, false],
      ['hiring_manager', false, false],
      ['viewer', false, false],
      [null, false, false],
      // isCompanyAdmin overrides everything
      ['recruiter', true, true],
      [null, true, true],
    ])('role=%s isCompanyAdmin=%s → %s', (role, isCompanyAdmin, expected) => {
      expect(hasIntegrationsRead(role, isCompanyAdmin)).toBe(expected);
    });
  });

  describe('hasIntegrationsManage', () => {
    it.each([
      ['admin', false, true],
      ['manager', false, false],
      ['recruiter', false, false],
      ['hiring_manager', false, false],
      ['viewer', false, false],
      [null, false, false],
      // isCompanyAdmin overrides everything
      ['recruiter', true, true],
      [null, true, true],
    ])('role=%s isCompanyAdmin=%s → %s', (role, isCompanyAdmin, expected) => {
      expect(hasIntegrationsManage(role, isCompanyAdmin)).toBe(expected);
    });
  });
});
