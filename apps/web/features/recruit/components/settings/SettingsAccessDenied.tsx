import { ShieldAlert } from 'lucide-react';

/**
 * Shown in the Settings content area when a user opens a sub-section they lack
 * permission for via a direct URL (PE-404). The settings shell + sidebar stay
 * visible so the user can navigate to a section they can access.
 */
export default function SettingsAccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: 'linear-gradient(135deg,#FEF2F2,#FEE2E2)' }}
      >
        <ShieldAlert size={28} style={{ color: '#DC2626' }} />
      </div>
      <div className="text-[17px] font-bold text-gray-800 mb-1">
        You do not have permission to access this page
      </div>
      <div className="text-[13px] text-gray-400 max-w-sm">
        Your role doesn&apos;t include access to this setting. Pick another section from the menu, or
        ask an admin to update your permissions.
      </div>
    </div>
  );
}
