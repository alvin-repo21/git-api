'use client';

import { useState, useEffect, useMemo } from 'react';
import { Info, Check, FileText } from 'lucide-react';
import type { ComplianceSettingsResponse, UpdateComplianceSettings } from '@payezy/contracts';
import {
  useComplianceSettings,
  useUpdateComplianceSettings,
} from '@/features/recruit/hooks/useComplianceSettings';
import { useUiStore } from '@/features/recruit/stores/uiStore';
import type { ApiError } from '@/features/recruit/types';

interface Notice {
  id: string;
  label: string;
  toggleLabel: string;
  text: string;
  enabled: boolean;
}

const DEFAULTS: Omit<Notice, 'text' | 'enabled'>[] = [
  {
    id: 'equal_opps',
    label: 'Equal Opportunities Statement',
    toggleLabel: 'Include Equal Opps Statement on All Postings',
  },
  {
    id: 'right_to_work',
    label: 'Right to Work Notice',
    toggleLabel: 'Include Right to Work Notice on All Postings',
  },
  {
    id: 'gdpr',
    label: 'Data Processing Notice (GDPR)',
    toggleLabel: 'Include GDPR Notice on All Postings',
  },
  {
    id: 'dbs',
    label: 'DBS Check Notice',
    toggleLabel: 'Include DBS Notice When Applicable',
  },
];

function apiToNotices(data: ComplianceSettingsResponse): Notice[] {
  const find = (id: string) => DEFAULTS.find((d) => d.id === id)!;
  return [
    { ...find('equal_opps'), text: data.equalOppsStatement, enabled: data.includeEqualOpps },
    { ...find('right_to_work'), text: data.rightToWorkNotice, enabled: data.includeRightToWork },
    { ...find('gdpr'), text: data.gdprNotice, enabled: data.includeGdprNotice },
    { ...find('dbs'), text: data.dbsNotice, enabled: data.includeDbsNotice },
  ];
}

function noticesToApi(notices: Notice[]): UpdateComplianceSettings {
  const get = (id: string) => notices.find((n) => n.id === id);
  const eqText   = get('equal_opps')?.text   ?? '';
  const rtwText  = get('right_to_work')?.text ?? '';
  const gdprText = get('gdpr')?.text          ?? '';
  const dbsText  = get('dbs')?.text           ?? '';
  return {
    ...(eqText   ? { equalOppsStatement: eqText }  : {}),
    includeEqualOpps:   get('equal_opps')?.enabled    ?? false,
    ...(rtwText  ? { rightToWorkNotice: rtwText }  : {}),
    includeRightToWork: get('right_to_work')?.enabled ?? false,
    ...(gdprText ? { gdprNotice: gdprText }        : {}),
    includeGdprNotice:  get('gdpr')?.enabled          ?? false,
    ...(dbsText  ? { dbsNotice: dbsText }          : {}),
    includeDbsNotice:   get('dbs')?.enabled           ?? false,
  };
}

function hasAlphanumeric(text: string): boolean {
  return /\p{L}|\p{N}/u.test(text);
}

function validateNotices(notices: Notice[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const notice of notices) {
    if (notice.enabled && notice.text.trim().length === 0) {
      errors[notice.id] = 'This field is required. Please enter a valid statement.';
    } else if (notice.text.trim().length > 0 && !hasAlphanumeric(notice.text)) {
      errors[notice.id] = 'Please enter valid text. Fields cannot contain only special characters.';
    }
  }
  return errors;
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0"
      style={{ background: enabled ? '#6366F1' : '#D1D5DB' }}
      aria-checked={enabled}
      role="switch"
    >
      <span
        className="inline-block h-4 w-4 rounded-full bg-white shadow transition-transform"
        style={{ transform: enabled ? 'translateX(22px)' : 'translateX(2px)' }}
      />
    </button>
  );
}

export default function SettingsCompliance() {
  const { data, isLoading, isError, refetch } = useComplianceSettings();
  const { mutate: save, isPending } = useUpdateComplianceSettings();
  const addToast = useUiStore((s) => s.addToast);

  const [notices, setNotices] = useState<Notice[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const savedNotices = useMemo(() => (data ? apiToNotices(data) : []), [data]);
  const isDirty =
    notices.length > 0 && JSON.stringify(notices) !== JSON.stringify(savedNotices);

  useEffect(() => {
    if (data && !isDirty) setNotices(apiToNotices(data));
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  function updateText(id: string, text: string) {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, text } : n)));
    if (errors[id]) setErrors((prev) => { const next = { ...prev }; delete next[id]; return next; });
  }

  function updateEnabled(id: string, enabled: boolean) {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, enabled } : n)));
  }

  function handleSave() {
    const validationErrors = validateNotices(notices);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    save(noticesToApi(notices), {
      onSuccess: () => addToast({ type: 'success', title: 'Compliance settings saved' }),
      onError: (err) => {
        const apiErr = err as unknown as ApiError;
        addToast({ type: 'error', title: 'Failed to save changes', description: apiErr.message });
      },
    });
  }

  if (isError) {
    return (
      <div
        className="rounded-2xl p-8 text-center"
        style={{ border: '1px solid #FEE2E2', background: '#FFF5F5' }}
      >
        <p className="text-[13px] text-red-600 font-medium mb-3">
          Failed to load compliance settings.
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="text-[12px] text-red-500 underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-5 bg-gray-100 rounded w-40" />
            <div className="h-3.5 bg-gray-100 rounded w-72" />
          </div>
          <div className="h-9 w-28 bg-gray-100 rounded-xl" />
        </div>
        <div className="rounded-2xl bg-white" style={{ border: '1px solid #E5E7EB' }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="px-6 py-5 space-y-3 border-b border-gray-100 last:border-0">
              <div className="h-4 bg-gray-100 rounded w-48" />
              <div className="h-20 bg-gray-100 rounded-lg" />
              <div className="h-4 bg-gray-100 rounded w-64" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header — matches Locations pattern */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-linear-to-br from-indigo-50 to-indigo-100 text-indigo-600">
            <FileText size="20" />
          </div>
          <div>
            <h2 className="text-[20px] font-semibold text-slate-800">Compliance & Legal</h2>
            <p className="text-[13px] text-slate-500 mt-0.5">
              Default statements included on all job postings for UK employment law compliance.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {isDirty && (
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-amber-500">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
              Unsaved changes
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={!isDirty || isPending}
            className="flex items-center gap-1.5 text-[13px] font-semibold text-white rounded-xl px-4 transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ height: 36, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
          >
            <Check size={13} />
            {isPending ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-white" style={{ border: '1px solid #E5E7EB' }}>
        {/* Notice blocks */}
        <div className="divide-y divide-gray-100">
          {notices.map((notice) => {
            const error = errors[notice.id];
            return (
              <div key={notice.id} className="px-6 py-5 space-y-3">
                <label htmlFor={`notice-${notice.id}`} className="block text-[14px] font-semibold text-gray-700">
                  {notice.label}
                  {notice.enabled && <span className="text-red-500" aria-hidden="true"> *</span>}
                </label>
                <textarea
                  id={`notice-${notice.id}`}
                  aria-required={notice.enabled}
                  value={notice.text}
                  onChange={(e) => updateText(notice.id, e.target.value)}
                  rows={3}
                  className="w-full rounded-[10px] text-[13px] font-medium text-gray-800 resize-vertical focus:outline-none"
                  style={{
                    border: `1.5px solid ${error ? '#EF4444' : '#E5E7EB'}`,
                    padding: '10px 12px',
                    minHeight: 88,
                    background: 'white',
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={(e) => {
                    if (!error) e.currentTarget.style.borderColor = '#6366F1';
                  }}
                  onBlur={(e) => {
                    if (!error) e.currentTarget.style.borderColor = '#E5E7EB';
                  }}
                />
                {error && (
                  <p className="text-[12px] text-red-500 font-medium">{error}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-gray-600">{notice.toggleLabel}</span>
                  <Toggle enabled={notice.enabled} onChange={(v) => updateEnabled(notice.id, v)} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Info footer */}
        <div className="px-6 pb-6 pt-2">
          <div
            className="flex items-start gap-3 p-4"
            style={{ background: '#EFF6FF', borderLeft: '3px solid #3B82F6', borderRadius: 24 }}
          >
            <Info size={15} style={{ color: '#3B82F6' }} className="shrink-0 mt-0.5" />
            <p className="text-[13px] leading-relaxed" style={{ color: '#1D4ED8' }}>
              These statements ensure your job postings comply with UK employment legislation
              including the Equality Act 2010, Immigration Act 2016, and GDPR. Consult your legal
              team before making significant changes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
