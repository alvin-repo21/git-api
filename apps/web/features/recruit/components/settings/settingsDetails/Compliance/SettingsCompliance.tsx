'use client';

import { useState } from 'react';
import { Info, Check, FileText } from 'lucide-react';
import { Button } from '@payezy/ui';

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
    label: 'DBS Check Notice (Optional)',
    toggleLabel: 'Include DBS Notice When Applicable',
  },
];

const DEFAULT_TEXTS: Record<string, string> = {
  equal_opps:
    'We are an equal opportunity employer and welcome applications from all qualified candidates regardless of race, gender, disability, religion, sexual orientation, or age.',
  right_to_work:
    'Applicants must have the legal right to work in the United Kingdom. Proof of right to work will be required before any offer of employment is made.',
  gdpr: 'By applying for this role, you consent to the processing of your personal data in accordance with GDPR. Your data will be retained for 12 months and used solely for recruitment purposes.',
  dbs: 'This role may require a Disclosure and Barring Service (DBS) check. The level of check will be specified in the individual job description.',
};

const DEFAULT_ENABLED: Record<string, boolean> = {
  equal_opps: true,
  right_to_work: true,
  gdpr: true,
  dbs: false,
};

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
  const [notices, setNotices] = useState<Notice[]>(
    DEFAULTS.map((d) => ({
      ...d,
      text: DEFAULT_TEXTS[d.id] ?? '',
      enabled: DEFAULT_ENABLED[d.id] ?? false,
    })),
  );
  const [isDirty, setIsDirty] = useState(false);

  function updateText(id: string, text: string) {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, text } : n)));
    setIsDirty(true);
  }

  function updateEnabled(id: string, enabled: boolean) {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, enabled } : n)));
    setIsDirty(true);
  }

  function handleSave() {
    setIsDirty(false);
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
            disabled={!isDirty}
            className="flex items-center gap-1.5 text-[13px] font-semibold text-white rounded-xl px-4 transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ height: 36, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
          >
            <Check size={13} />
            Save Changes
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-white" style={{ border: '1px solid #E5E7EB' }}>
        {/* Notice blocks */}
        <div className="divide-y divide-gray-100">
          {notices.map((notice) => (
            <div key={notice.id} className="px-6 py-5 space-y-3">
              <label className="block text-[14px] font-semibold text-gray-700">
                {notice.label}
              </label>
              <textarea
                value={notice.text}
                onChange={(e) => updateText(notice.id, e.target.value)}
                rows={3}
                className="w-full rounded-[10px] text-[13px] font-medium text-gray-800 resize-vertical focus:outline-none"
                style={{
                  border: '1.5px solid #E5E7EB',
                  padding: '10px 12px',
                  minHeight: 88,
                  background: 'white',
                  transition: 'border-color 0.15s',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#6366F1';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#E5E7EB';
                }}
              />
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-gray-600">{notice.toggleLabel}</span>
                <Toggle enabled={notice.enabled} onChange={(v) => updateEnabled(notice.id, v)} />
              </div>
            </div>
          ))}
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
