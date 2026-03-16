/**
 * CASL Ability — permission rules for PayEzy Recruit
 *
 * These rules run identically in:
 *   - Next.js Server Components (before HTML is sent)
 *   - Client Components (to show/hide UI elements)
 *   - NestJS guards (before API responses are sent)
 *
 * Call defineAbilityFor(role) with the user's role from the JWT.
 *
 * Usage:
 *   const ability = defineAbilityFor('RECRUITER')
 *   ability.can('create', 'JobPosting')   // true
 *   ability.can('delete', 'JobPosting')   // false — only ADMIN/OWNER
 */

import { AbilityBuilder, createMongoAbility, type MongoAbility } from '@casl/ability';

import type { UserRole } from '../types';

type Action = 'create' | 'read' | 'update' | 'delete' | 'manage';
type Subject =
  | 'JobPosting'
  | 'Candidate'
  | 'Interview'
  | 'Report'
  | 'TeamMember'
  | 'Settings'
  | 'all';

export type AppAbility = MongoAbility<[Action, Subject]>;

export function defineAbilityFor(role: UserRole): AppAbility {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  switch (role) {
    case 'OWNER':
    case 'ADMIN':
      // Full access to everything
      can('manage', 'all');
      break;

    case 'HIRING_MANAGER':
      can('read', 'JobPosting');
      can('update', 'JobPosting'); // Can edit, but not delete
      can('create', 'JobPosting');
      can('read', 'Candidate');
      can('update', 'Candidate'); // Move through pipeline, add notes
      can('create', 'Interview');
      can('update', 'Interview');
      can('read', 'Report');
      cannot('delete', 'JobPosting');
      cannot('manage', 'TeamMember');
      cannot('manage', 'Settings');
      break;

    case 'RECRUITER':
      can('read', 'JobPosting');
      can('read', 'Candidate');
      can('update', 'Candidate'); // Move through pipeline, add notes
      can('create', 'Interview');
      can('update', 'Interview');
      can('read', 'Report');
      cannot('create', 'JobPosting');
      cannot('delete', 'JobPosting');
      cannot('manage', 'TeamMember');
      cannot('manage', 'Settings');
      break;

    case 'VIEWER':
      can('read', 'JobPosting');
      can('read', 'Candidate');
      can('read', 'Report');
      // Read only — cannot create, update, or delete anything
      break;
  }

  return build();
}
