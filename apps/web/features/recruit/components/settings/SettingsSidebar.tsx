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

interface NavItem {
  label: string;
  icon: LucideIcon;
  to: string;
  soon?: boolean;
}

const RECRUITING_ITEMS: NavItem[] = [
  { label: 'Departments', icon: Building2, to: '/recruit/settings/departments' },
  { label: 'Locations', icon: MapPin, to: '/recruit/settings/locations' },
  { label: 'Compliance', icon: FileText, to: '/recruit/settings/compliance' },
  { label: 'Email Templates', icon: Mail, to: '/recruit/settings/email-templates' },
  { label: 'Date & Time', icon: CalendarClock, to: '/recruit/settings/date-time' },
  { label: 'Change Password', icon: LockKeyhole, to: '/recruit/settings/change-password' },
];

const SYSTEM_ITEMS: NavItem[] = [
  { label: 'Team & Permissions', icon: Shield, to: '/recruit/settings/team' },
  { label: 'Integrations', icon: Plug, to: '/recruit/settings/integrations' },
  { label: 'Notifications', icon: BellRing, to: '/recruit/settings/notifications' },
];

function NavGroup({ title, items }: { title: string; items: NavItem[] }) {
  const pathname = usePathname();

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
  return (
    <div className="w-65 shrink-0 rounded-2xl overflow-hidden sticky top-22 bg-white/90 backdrop-blur-xl border border-black/4 shadow-sm">
      <div className="py-5">
        <NavGroup title="General Settings" items={RECRUITING_ITEMS} />
        <div className="mt-6">
          <NavGroup title="System" items={SYSTEM_ITEMS} />
        </div>
      </div>
    </div>
  );
}
