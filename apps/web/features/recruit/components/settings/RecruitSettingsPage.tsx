'use client';

import { useState } from 'react';
import { ShieldCheck, Users } from 'lucide-react';

import { useAuthStore } from '../../stores/authStore';

import RolePermissionsSection from './RolePermissionsSection';
import TeamMembersSection from './TeamMembersSection';

type Tab = 'team-members' | 'role-permissions';

export function RecruitSettingsPage() {
  const isCompanyAdmin = useAuthStore((s) => s.isCompanyAdmin);
  const role = useAuthStore((s) => s.activeRole?.role ?? null);

  // Backend grants `recruit:role_permissions:read` to ADMIN role only by default.
  // Company admins always pass the backend's PermissionGuard short-circuit.
  const canManageRolePermissions = isCompanyAdmin || role === 'admin';

  const [tab, setTab] = useState<Tab>('team-members');

  return (
    <div className="px-6 py-6">
      <div className="mb-6">
        <h1 className="text-[24px] font-bold text-slate-900">Settings</h1>
        <p className="text-[13px] text-slate-500">Configure your workspace</p>
      </div>

      {canManageRolePermissions && (
        <div
          className="mb-6 inline-flex items-center gap-1 rounded-[10px] p-1"
          style={{ background: '#F1F5F9' }}
        >
          <TabButton
            active={tab === 'team-members'}
            onClick={() => setTab('team-members')}
            icon={<Users size={14} />}
            label="Team Members"
          />
          <TabButton
            active={tab === 'role-permissions'}
            onClick={() => setTab('role-permissions')}
            icon={<ShieldCheck size={14} />}
            label="Role Permissions"
          />
        </div>
      )}

      {tab === 'team-members' || !canManageRolePermissions ? (
        <TeamMembersSection />
      ) : (
        <RolePermissionsSection />
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 rounded-[8px] text-[13px] font-medium transition-all ${
        active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
      }`}
      style={{ height: 32 }}
    >
      {icon}
      {label}
    </button>
  );
}
