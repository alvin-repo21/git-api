'use client';

import { useEffect } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

import { useUiStore } from '@/features/recruit/stores/uiStore';

const ICON_MAP = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
} as const;

const STYLE_MAP = {
  success: 'bg-white border-green-200 text-green-800',
  error: 'bg-white border-red-200 text-red-800',
  warning: 'bg-white border-amber-200 text-amber-800',
  info: 'bg-white border-blue-200 text-blue-800',
} as const;

const ICON_STYLE_MAP = {
  success: 'text-green-500',
  error: 'text-red-500',
  warning: 'text-amber-500',
  info: 'text-blue-500',
} as const;

const AUTO_DISMISS_MS = 4000;

export default function ToastContainer() {
  const toasts = useUiStore((state) => state.toasts);
  const removeToast = useUiStore((state) => state.removeToast);

  useEffect(() => {
    if (toasts.length === 0) return;

    const latest = toasts[toasts.length - 1]!;
    const timer = setTimeout(() => removeToast(latest.id), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [toasts, removeToast]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-200 flex flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = ICON_MAP[toast.type];
        return (
          <div
            key={toast.id}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg animate-toast-up ${STYLE_MAP[toast.type]}`}
          >
            <Icon className={`h-5 w-5 shrink-0 ${ICON_STYLE_MAP[toast.type]}`} />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{toast.title}</p>
              {toast.description && (
                <p className="text-xs opacity-70 mt-0.5">{toast.description}</p>
              )}
            </div>
            {toast.action && (
              <button
                onClick={() => { toast.action!.onClick(); removeToast(toast.id); }}
                className="ml-1 shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold underline underline-offset-2 opacity-70 hover:opacity-100 transition-opacity"
              >
                {toast.action.label}
              </button>
            )}
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-2 shrink-0 rounded-md p-0.5 opacity-50 hover:opacity-100 transition-opacity"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
