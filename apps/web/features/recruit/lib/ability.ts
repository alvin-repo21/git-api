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
import type { AppAbility, PermissionConfig } from '@payezy/contracts';

export type { AppAbility };

/**
 * Build a CASL ability from the current auth state.
 *
 * When `effectivePermissions` is provided (from GET /recruit/me/permissions),
 * the ability reflects the tenant's admin-customised role matrix — so UI
 * affordances match what the backend actually allows (PE-393). When omitted
 * (still loading, query errored, or company admin), we fall back to
 * DEFAULT_PERMISSIONS; the backend remains the enforcement boundary either way.
 */
export function buildAbility(
  authState: {
    activeRole: { module: string; role: string } | null;
    isCompanyAdmin: boolean;
  },
  effectivePermissions?: string[] | null,
): AppAbility {
  if (!authState.activeRole) {
    // Not logged in — return empty ability (no permissions)
    return buildAbilityForModule('none', { role: 'none', isCompanyAdmin: false }, {});
  }

  const { module, role } = authState.activeRole;

  // Effective keys take precedence; otherwise the seeded defaults. Company
  // admins are short-circuited to `manage all` inside buildAbilityForModule
  // regardless of the config passed here.
  const permissionConfig: PermissionConfig = effectivePermissions
    ? { [module]: { [role]: effectivePermissions } }
    : DEFAULT_PERMISSIONS;

  return buildAbilityForModule(
    module,
    {
      role,
      isCompanyAdmin: authState.isCompanyAdmin,
    },
    permissionConfig,
  );
}
