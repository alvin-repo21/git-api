'use client';

import SettingsSidebar from './SettingsSidebar';

export function RecruitSettingsPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="">
      <div className="mb-5">
        <h1 className="text-[24px] font-bold text-slate-900">Settings</h1>
        <p className="text-[13px] text-slate-500">Configure your workspace</p>
      </div>
      <div className="flex gap-8 items-start">
        <SettingsSidebar />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
