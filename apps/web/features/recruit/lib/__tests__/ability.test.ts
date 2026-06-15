/**
 * PE-393 — buildAbility with tenant-effective permissions.
 *
 * The CASL ability must reflect the *effective* (admin-customised) permission
 * set when one is supplied, and fall back to DEFAULT_PERMISSIONS otherwise, so
 * the UI gates match what the backend enforces.
 */
import { describe, it, expect } from 'vitest';
import { RECRUIT_PERMISSIONS } from '@payezy/contracts';

import { buildAbility } from '../ability';

const recruiter = {
  activeRole: { module: 'recruit', role: 'recruiter' },
  isCompanyAdmin: false,
};

describe('buildAbility (PE-393 effective permissions)', () => {
  it('grants create:JobPosting when the effective permissions include it', () => {
    const ability = buildAbility(recruiter, [
      RECRUIT_PERMISSIONS.JOB_POSTING_CREATE,
      RECRUIT_PERMISSIONS.JOB_POSTING_READ,
    ]);
    expect(ability.can('create', 'JobPosting')).toBe(true);
  });

  it('denies create:JobPosting when an admin disabled it (key absent from effective set)', () => {
    const ability = buildAbility(recruiter, [RECRUIT_PERMISSIONS.JOB_POSTING_READ]);
    expect(ability.can('create', 'JobPosting')).toBe(false);
    // Read still works — proves the role is wired, the key is just absent.
    expect(ability.can('read', 'JobPosting')).toBe(true);
  });

  it('falls back to DEFAULT_PERMISSIONS when no effective set is supplied', () => {
    // Recruiter has job_posting:create by default — the pre-PE-393 behaviour,
    // used while the permissions request is in flight or has errored.
    const ability = buildAbility(recruiter, null);
    expect(ability.can('create', 'JobPosting')).toBe(true);
  });

  it('lets company admins manage everything regardless of the effective set', () => {
    const ability = buildAbility(
      { activeRole: { module: 'recruit', role: 'admin' }, isCompanyAdmin: true },
      [],
    );
    expect(ability.can('create', 'JobPosting')).toBe(true);
    expect(ability.can('delete', 'JobPosting')).toBe(true);
  });

  it('grants nothing when there is no active role', () => {
    const ability = buildAbility({ activeRole: null, isCompanyAdmin: false });
    expect(ability.can('read', 'JobPosting')).toBe(false);
  });
});
