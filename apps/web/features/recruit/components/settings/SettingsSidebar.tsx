'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  MapPin,
  FileText,
  Building2,
  Mail,
  Shield,
  type LucideIcon,
  Plug,
  BellRing,
  CalendarClock,
  LockKeyhole,
} from 'lucide-react';
import type { Action, Subject } from '@payezy/contracts';

import { useAbility } from '../../hooks/useAbility';

interface NavItem {
  label: string;
  icon: LucideIcon;
  to: string;
  soon?: boolean;
  // PE-404: permission gating this section. Omitted = always visible (e.g. the
  // personal Change Password page). action/subject must mirror settings-sections.ts.
  action?: Action;
  subject?: Subject;
}

const RECRUITING_ITEMS: NavItem[] = [
  { label: 'Departments', icon: Building2, to: '/recruit/settings/departments', action: 'read', subject: 'Settings' },
  { label: 'Locations', icon: MapPin, to: '/recruit/settings/locations', action: 'read', subject: 'Settings' },
  { label: 'Compliance', icon: FileText, to: '/recruit/settings/compliance', action: 'read', subject: 'Settings' },
  { label: 'Email Templates', icon: Mail, to: '/recruit/settings/email-templates', action: 'read', subject: 'EmailTemplate' },
  { label: 'Date & Time', icon: CalendarClock, to: '/recruit/settings/date-time', action: 'read', subject: 'Settings' },
  { label: 'Change Password', icon: LockKeyhole, to: '/recruit/settings/change-password' },
];

const SYSTEM_ITEMS: NavItem[] = [
  { label: 'Team & Permissions', icon: Shield, to: '/recruit/settings/team', action: 'read', subject: 'TeamMember' },
  { label: 'Integrations', icon: Plug, to: '/recruit/settings/integrations', action: 'read', subject: 'Integrations' },
  { label: 'Notifications', icon: BellRing, to: '/recruit/settings/notifications', action: 'read', subject: 'Settings' },
];

function NavGroup({ title, items }: { title: string; items: NavItem[] }) {
  const pathname = usePathname();

  if (items.length === 0) return null;

  return (
    <div>
      <p className="px-5 mb-2 text-[11px] font-bold text-gray-400 uppercase tracking-[0.06em]">
        {title}
      </p>
      <div>
        {items.map(({ label, icon: Icon, to, soon }) => {
          const isActive = pathname === to;
          return (
            <Link
              key={to}
              href={to}
              className={`flex items-center gap-3 px-5 py-2.5 text-[14px] font-medium transition-all duration-150 relative border-l-[3px] ${
                isActive
                  ? 'bg-blue-50 text-primary border-primary font-semibold'
                  : 'text-gray-600 border-transparent hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-primary' : 'text-gray-400'} />
              <span className="flex-1">{label}</span>
              {soon && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500">
                  Soon
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function SettingsSidebar() {
  // PE-404: only show sections the user can actually open. Items without a
  // subject (Change Password) are always visible.
  const ability = useAbility();
  const visible = (items: NavItem[]) =>
    items.filter((i) => !i.subject || ability.can(i.action!, i.subject));

  const recruitingItems = visible(RECRUITING_ITEMS);
  const systemItems = visible(SYSTEM_ITEMS);

  return (
    <div className="w-65 shrink-0 rounded-2xl overflow-hidden sticky top-22 bg-white/90 backdrop-blur-xl border border-black/4 shadow-sm">
      <div className="py-5">
        <NavGroup title="General Settings" items={recruitingItems} />
        {systemItems.length > 0 && (
          <div className="mt-6">
            <NavGroup title="System" items={systemItems} />
          </div>
        )}
      </div>
    </div>
  );
}
