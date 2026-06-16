'use client';

/**
 * Redirects /recruit/settings to the first sub-section the current user can
 * access (PE-404). Previously it always sent users to Departments, which is
 * admin-only — non-admins landed on a "no permission" page. Change Password is
 * the universal fallback (no permission required), so there's always a target.
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAbility } from '../../hooks/useAbility';
import { usePermissions } from '../../hooks/usePermissions';
import { SETTINGS_SECTION_PERMS } from './settings-sections';

export default function SettingsIndexRedirect() {
  const router = useRouter();
  const ability = useAbility();
  const { isLoading } = usePermissions();

  useEffect(() => {
    if (isLoading) return;
    const target =
      SETTINGS_SECTION_PERMS.find((s) => !s.subject || ability.can(s.action!, s.subject)) ??
      SETTINGS_SECTION_PERMS[SETTINGS_SECTION_PERMS.length - 1];
    router.replace(target?.to ?? '/recruit/settings/change-password');
  }, [isLoading, ability, router]);

  return (
    <div className="flex items-center justify-center py-20">
      <p className="text-sm text-gray-400">Loading…</p>
    </div>
  );
}
