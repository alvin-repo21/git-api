import type { Action, Subject } from '@payezy/contracts';

/**
 * Permission required to view each Settings sub-section (PE-404).
 *
 * Mirrors the backend `@RequirePermission` on each section's read endpoint:
 *   - Departments / Locations / Compliance / Date & Time / Notifications → `settings:read`
 *   - Email Templates → `email_template:read`
 *   - Team & Permissions → `team_member:read`
 *   - Integrations → `integrations:read`
 *   - Change Password → personal, no permission (always available)
 *
 * Shared by SettingsSidebar (which items to show) and the Settings index
 * redirect (which section to land on). `subject` omitted = always accessible.
 */
export interface SettingsSectionPerm {
  to: string;
  action?: Action;
  subject?: Subject;
}

export const SETTINGS_SECTION_PERMS: SettingsSectionPerm[] = [
  { to: '/recruit/settings/departments', action: 'read', subject: 'Settings' },
  { to: '/recruit/settings/locations', action: 'read', subject: 'Settings' },
  { to: '/recruit/settings/compliance', action: 'read', subject: 'Settings' },
  { to: '/recruit/settings/email-templates', action: 'read', subject: 'EmailTemplate' },
  { to: '/recruit/settings/date-time', action: 'read', subject: 'Settings' },
  { to: '/recruit/settings/change-password' },
  { to: '/recruit/settings/team', action: 'read', subject: 'TeamMember' },
  { to: '/recruit/settings/integrations', action: 'read', subject: 'Integrations' },
  { to: '/recruit/settings/notifications', action: 'read', subject: 'Settings' },
];
