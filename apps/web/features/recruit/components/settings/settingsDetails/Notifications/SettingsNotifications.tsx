'use client';

import { useEffect, useState } from 'react';
import { Bell, Mail } from 'lucide-react';
import { Button, Switch } from '@payezy/ui';

import {
  useNotificationSettings,
  useUpdateNotificationSettings,
} from '@/features/recruit/hooks/useNotificationSettings';
import { useUiStore } from '@/features/recruit/stores/uiStore';

interface ToggleRowProps {
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled: boolean;
}

function ToggleRow({
  icon,
  iconBg,
  iconColor,
  title,
  description,
  checked,
  onChange,
  disabled,
}: ToggleRowProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 flex items-center gap-4">
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
        style={{ background: iconBg, color: iconColor }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[14px] font-bold text-gray-900">{title}</p>
        <p className="text-[12px] text-gray-500 mt-0.5">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} />
    </div>
  );
}

export default function SettingsNotifications() {
  const { data, isLoading, isError } = useNotificationSettings();
  const updateMutation = useUpdateNotificationSettings();
  const addToast = useUiStore((s) => s.addToast);

  const [emailEnabled, setEmailEnabled] = useState(true);
  const [inAppEnabled, setInAppEnabled] = useState(true);

  // Hydrate local state once the GET resolves; subsequent edits stay local
  // until Save persists.
  useEffect(() => {
    if (data) {
      setEmailEnabled(data.emailEnabled);
      setInAppEnabled(data.inAppEnabled);
    }
  }, [data]);

  const dirty =
    !!data && (data.emailEnabled !== emailEnabled || data.inAppEnabled !== inAppEnabled);

  function handleSave() {
    updateMutation.mutate(
      { emailEnabled, inAppEnabled },
      {
        onSuccess: () => addToast({ type: 'success', title: 'Notification settings saved' }),
        onError: () =>
          addToast({ type: 'error', title: 'Could not save notification settings' }),
      },
    );
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-linear-to-br from-indigo-50 to-indigo-100 text-indigo-600">
            <Bell size="20" />
          </div>
          <div>
            <h2 className="text-[20px] font-semibold text-slate-800">Notifications</h2>
            <p className="text-[13px] text-slate-500 mt-0.5">
              Control how the hiring team receives updates across email and in-app channels.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="primary"
            type="button"
            onClick={handleSave}
            disabled={!dirty || updateMutation.isPending}
            className="px-4 py-2 rounded-full text-[12px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-50 h-9"
          >
            {updateMutation.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-2">
          <div className="h-20 rounded-2xl bg-gray-100 animate-pulse" />
          <div className="h-20 rounded-2xl bg-gray-100 animate-pulse" />
        </div>
      )}

      {isError && (
        <p className="text-[13px] text-red-500">
          Could not load notification settings. Refresh to retry.
        </p>
      )}

      {!isLoading && !isError && (
        <div className="space-y-2">
          <ToggleRow
            icon={<Mail size={16} />}
            iconBg="linear-gradient(135deg, #DBEAFE, #BFDBFE)"
            iconColor="#2563EB"
            title="Email"
            description="Send recruiting events to inboxes (applications, interviews, offers, team invites)."
            checked={emailEnabled}
            onChange={setEmailEnabled}
            disabled={updateMutation.isPending}
          />
          <ToggleRow
            icon={<Bell size={16} />}
            iconBg="linear-gradient(135deg, #EDE9FE, #DDD6FE)"
            iconColor="#7C3AED"
            title="In-app"
            description="Show recruiting events in the bell-icon dropdown for the hiring team."
            checked={inAppEnabled}
            onChange={setInAppEnabled}
            disabled={updateMutation.isPending}
          />
        </div>
      )}
    </div>
  );
}
