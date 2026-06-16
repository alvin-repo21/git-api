'use client';

/**
 * RequireAbility — client-side route guard for permission-gated pages (PE-393).
 *
 * Renders `children` only when the current user can perform `action` on
 * `subject`; otherwise redirects to `redirectTo` (default: the jobs list).
 *
 * This is a UX guard, not a security boundary — the backend PermissionGuard is
 * the real enforcement. It exists so a user who lacks a permission can't reach
 * a page (e.g. the job-creation wizard) by typing the URL directly, mirroring
 * the hidden entry-point button.
 *
 * It waits for the effective-permissions query to settle before deciding, so a
 * user is never bounced off the stale DEFAULT_PERMISSIONS fallback that
 * useAbility uses while the request is in flight. Company admins (whose query
 * is skipped) and error/fallback cases resolve immediately.
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Action, Subject } from '@payezy/contracts';

import { useAbility } from '../../hooks/useAbility';
import { usePermissions } from '../../hooks/usePermissions';

interface RequireAbilityProps {
  action: Action;
  subject: Subject;
  children: React.ReactNode;
  redirectTo?: string;
  /**
   * When provided, a denied user sees this node instead of being redirected.
   * Used for the Settings sub-pages (PE-404) so the settings shell/sidebar stays
   * and the content area shows a "no permission" message, rather than bouncing.
   */
  fallback?: React.ReactNode;
}

export function RequireAbility({
  action,
  subject,
  children,
  redirectTo = '/recruit/jobs',
  fallback,
}: RequireAbilityProps) {
  const router = useRouter();
  const ability = useAbility();
  // isLoading is true only while a non-admin's permissions request is in flight
  // (the query is disabled — never loading — for company admins).
  const { isLoading } = usePermissions();
  const allowed = ability.can(action, subject);
  const hasFallback = fallback !== undefined;

  useEffect(() => {
    // Only redirect when there's no in-place fallback to show.
    if (!isLoading && !allowed && !hasFallback) {
      router.replace(redirectTo);
    }
  }, [isLoading, allowed, hasFallback, redirectTo, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-gray-400">Loading…</p>
      </div>
    );
  }

  if (!allowed) {
    // Show the fallback in place, or render nothing while the redirect fires.
    return <>{hasFallback ? fallback : null}</>;
  }

  return <>{children}</>;
}
