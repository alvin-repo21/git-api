'use client';

import TeamMembersSection from './TeamMembersSection';

export function RecruitSettingsPage() {
  return (
    <div className="px-6 py-6">
      <div className="mb-6">
        <h1 className="text-[24px] font-bold text-slate-900">Settings</h1>
        <p className="text-[13px] text-slate-500">Configure your workspace</p>
      </div>

      <TeamMembersSection />
    </div>
  );
}
