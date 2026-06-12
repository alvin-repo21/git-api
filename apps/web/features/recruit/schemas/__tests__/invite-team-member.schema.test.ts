/**
 * PE-378 — Unit tests: Invite Team Member form schema validation.
 *
 * Pure data tests — no DOM, no rendering. Covers the alphanumeric guard added
 * so the Full Name / Job Title / Department fields reject values made up of
 * only special characters.
 */
import { describe, it, expect } from 'vitest';
import { inviteTeamMemberFormSchema } from '../invite-team-member.schema';

// Minimal valid payload — only email + accessLevel are required.
const VALID = {
  email: 'new.member@example.com',
  accessLevel: 'RECRUITER' as const,
};

function fieldErrors(data: unknown) {
  const result = inviteTeamMemberFormSchema.safeParse(data);
  if (result.success) return {};
  return result.error.flatten().fieldErrors;
}

describe('inviteTeamMemberFormSchema', () => {
  describe('valid input', () => {
    it('accepts the minimal required payload', () => {
      expect(inviteTeamMemberFormSchema.safeParse(VALID).success).toBe(true);
    });

    it('accepts empty strings on optional fields (react-hook-form emits "")', () => {
      const result = inviteTeamMemberFormSchema.safeParse({
        ...VALID,
        fullName: '',
        title: '',
        department: '',
      });
      expect(result.success).toBe(true);
    });

    it('accepts real names, titles and departments', () => {
      const result = inviteTeamMemberFormSchema.safeParse({
        ...VALID,
        fullName: "Jane O'Brien-Smith",
        title: 'Senior Recruiter',
        department: 'People & Culture',
      });
      expect(result.success).toBe(true);
    });

    it('accepts a value containing at least one digit', () => {
      expect(inviteTeamMemberFormSchema.safeParse({ ...VALID, fullName: 'Agent 007' }).success).toBe(
        true,
      );
    });
  });

  // ── PE-378: reject special-character-only values ──────────────────────────
  describe('rejects values containing only special characters', () => {
    it('fails when fullName is only special characters', () => {
      const errors = fieldErrors({ ...VALID, fullName: '!@#$@$' });
      expect(errors.fullName).toContain('Full name must contain at least one letter or number');
    });

    it('fails when title is only special characters', () => {
      const errors = fieldErrors({ ...VALID, title: '@!####' });
      expect(errors.title).toContain('Job title must contain at least one letter or number');
    });

    it('fails when department is only special characters', () => {
      const errors = fieldErrors({ ...VALID, department: '***' });
      expect(errors.department).toContain('Department must contain at least one letter or number');
    });
  });

  // ── PE-379: Access Level must be chosen explicitly (no preselected default) ──
  describe('access level is required', () => {
    it('fails when accessLevel is missing', () => {
      const { accessLevel: _omit, ...withoutAccessLevel } = VALID;
      const errors = fieldErrors(withoutAccessLevel);
      expect(errors.accessLevel).toContain('Select an access level');
    });

    it('fails when accessLevel is an empty string (placeholder state)', () => {
      const errors = fieldErrors({ ...VALID, accessLevel: '' });
      expect(errors.accessLevel).toContain('Select an access level');
    });
  });

  describe('length', () => {
    it('fails when fullName exceeds 200 characters', () => {
      const errors = fieldErrors({ ...VALID, fullName: 'a'.repeat(201) });
      expect(errors.fullName).toContain('Full name must be 200 characters or fewer');
    });
  });
});
