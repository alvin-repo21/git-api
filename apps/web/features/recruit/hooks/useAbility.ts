'use client';

/**
 * useAbility — single source of truth for CASL ability resolution in client
 * components. Reads activeRole + isCompanyAdmin from authStore and returns a
 * memoized AppAbility instance.
 *
 * Usage:
 *   const ability = useAbility();
 *   const canViewTeam = ability.can('view_team', 'Dashboard');
 *
 * Why a hook instead of inline `buildAbility(...)` calls everywhere:
 *   - Single place to evolve when ability resolution gains new inputs
 *     (e.g. tenant-customised permissions fetched from the API)
 *   - Stable reference per render via useMemo on the inputs that actually
 *     change (activeRole, isCompanyAdmin)
 *   - Removes the per-component useMemo + buildAbility boilerplate
 */

import { useMemo } from 'react';

import { useAuthStore } from '../stores/authStore';
import { buildAbility, type AppAbility } from '../lib/ability';

export function useAbility(): AppAbility {
  const activeRole = useAuthStore((s) => s.activeRole);
  const isCompanyAdmin = useAuthStore((s) => s.isCompanyAdmin);

  return useMemo(
    () => buildAbility({ activeRole, isCompanyAdmin }),
    [activeRole, isCompanyAdmin],
  );
}
