/**
 * CASL Ability — permission rules for PayEzy modules.
 *
 * Uses the shared ability builder from @payezy/contracts so the same
 * permission resolution logic runs on both frontend and backend.
 *
 * Usage:
 *   const ability = buildAbility(authStore)
 *   ability.can('create', 'JobPosting')   // true for admin
 *   ability.can('delete', 'JobPosting')   // false for viewer
 */

import {
  buildAbilityForModule,
  DEFAULT_PERMISSIONS,
} from '@payezy/contracts';
import type { AppAbility } from '@payezy/contracts';

export type { AppAbility };

/**
 * Build a CASL ability from the current auth state.
 *
 * Uses DEFAULT_PERMISSIONS from contracts. In the future, tenant-customised
 * permissions can be fetched from the API and passed here instead.
 */
export function buildAbility(authState: {
  activeRole: { module: string; role: string } | null;
  isCompanyAdmin: boolean;
}): AppAbility {
  if (!authState.activeRole) {
    // Not logged in — return empty ability (no permissions)
    return buildAbilityForModule('none', { role: 'none', isCompanyAdmin: false }, {});
  }

  return buildAbilityForModule(
    authState.activeRole.module,
    {
      role: authState.activeRole.role,
      isCompanyAdmin: authState.isCompanyAdmin,
    },
    DEFAULT_PERMISSIONS,
  );
}
