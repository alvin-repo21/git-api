'use client';
import { CheckCircle, Pencil, CalendarClock, Clock4, CalendarDays } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@payezy/ui';
import {
  TimeFormatSchema,
  DateFormatSchema,
  DATE_TIME_SETTINGS_DEFAULTS,
  type TimeFormat,
  type DateFormat,
} from '@payezy/contracts';
import { useSettingsDateTime } from '@/features/recruit/hooks/useSettingsDateTime';
import { useUpdateDateTimeSettings } from '@/features/recruit/hooks/useUpdateDateTimeSettings';
import { useUiStore } from '@/features/recruit/stores/uiStore';

interface FormatDraft {
  time: TimeFormat;
  date: DateFormat;
}

const TIME_FORMATS = TimeFormatSchema.options;
const DATE_FORMATS = DateFormatSchema.options;

function getTimeFormatLabel(fmt: TimeFormat): string {
  const hours = fmt.replace('_hour', '');
  return `${hours}-hour${fmt === '12_hour' ? ' (AM/PM)' : ''}`;
}

const DEFAULT: FormatDraft = {
  time: DATE_TIME_SETTINGS_DEFAULTS.timeFormat,
  date: DATE_TIME_SETTINGS_DEFAULTS.dateFormat,
};

function previewTime(fmt: TimeFormat): string {
  const now = new Date();
  return now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: fmt === '12_hour',
  });
}

function previewDate(fmt: DateFormat): string {
  const now = new Date();
  const DD = String(now.getDate()).padStart(2, '0');
  const MM = String(now.getMonth() + 1).padStart(2, '0');
  const YYYY = String(now.getFullYear());
  return fmt.replace('DD', DD).replace('MM', MM).replace('YYYY', YYYY);
}

export default function SettingsDateTime() {
  const { data, isLoading } = useSettingsDateTime();
  const updateMutation = useUpdateDateTimeSettings();
  const addToast = useUiStore((s) => s.addToast);

  const [editMode, setEditMode] = useState(false);
  const [success, setSuccess] = useState(false);
  const [saved, setSaved] = useState<FormatDraft>(DEFAULT);
  const [draft, setDraft] = useState<FormatDraft>(DEFAULT);

  useEffect(() => {
    if (data) {
      const loaded: FormatDraft = { time: data.timeFormat, date: data.dateFormat };
      setSaved(loaded);
      setDraft((prev) => (editMode ? prev : loaded));
    }
  }, [data, editMode]);

  function handleEdit() {
    setDraft(saved);
    setEditMode(true);
    setSuccess(false);
  }

  function handleCancel() {
    setDraft(saved);
    setEditMode(false);
  }

  async function handleUpdate() {
    try {
      await updateMutation.mutateAsync({ timeFormat: draft.time, dateFormat: draft.date });
      setSaved(draft);
      setSuccess(true);
      setEditMode(false);
    } catch {
      addToast({ type: 'error', title: 'Failed to save settings. Please try again.' });
    }
  }

  return (
    <>
      {/* Section header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-linear-to-br from-indigo-50 to-indigo-100 text-indigo-600">
            <CalendarClock size={20} />
          </div>
          <div>
            <h2 className="text-[20px] font-semibold text-slate-800">Date &amp; Time Format</h2>
            <p className="text-[13px] text-slate-500 mt-0.5">
              Configure how date and time appear across the application
            </p>
          </div>
        </div>
        {!editMode && (
          <Button
            variant="primary"
            onClick={handleEdit}
            className="flex items-center gap-2 px-4 rounded-full text-[12px] font-bold h-9"
          >
            <Pencil size={13} />
            Edit Settings
          </Button>
        )}
        {editMode && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 rounded-full text-[12px] font-bold h-9"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleUpdate}
              disabled={updateMutation.isPending}
              className="flex items-center gap-2 px-4 rounded-full text-[12px] font-bold h-9 disabled:opacity-60"
            >
              {updateMutation.isPending ? 'Saving…' : 'Update Settings'}
            </Button>
          </div>
        )}
      </div>

      <div className="shrink-0 rounded-2xl overflow-hidden sticky top-22 bg-white/90 backdrop-blur-xl border border-black/4 shadow-sm">
        <div className="p-8">
          <div className="space-y-6">
            {success && (
              <div className="flex items-center gap-2 text-[13px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                <CheckCircle size={15} className="shrink-0" />
                Date & Time settings saved. Changes will apply across the application.
              </div>
            )}

            <div className="flex gap-8">
              {isLoading ? (
                <>
                  <div className="space-y-2">
                    <div className="h-3 w-24 rounded bg-gray-200 animate-pulse" />
                    <div className="h-5 w-36 rounded bg-gray-200 animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 w-24 rounded bg-gray-200 animate-pulse" />
                    <div className="h-5 w-36 rounded bg-gray-200 animate-pulse" />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-[13px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      Current Time
                    </p>
                    <span className="flex items-center gap-2 text-[14px] font-semibold text-gray-800">
                      <Clock4 size="18" /> {previewTime(saved.time)}{' '}
                      <span className="text-[12px] font-normal text-gray-400">
                        ({getTimeFormatLabel(saved.time)})
                      </span>
                    </span>
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                      Current Date
                    </p>
                    <span className="flex items-center gap-2 text-[14px] font-semibold text-gray-800">
                      <CalendarDays size="18" /> {previewDate(saved.date)}{' '}
                      <span className="text-[12px] font-normal text-gray-400">
                        ({saved.date})
                      </span>
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Time format */}
            <div>
              <p className="text-[13px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                Time Format <span className="text-red-500">*</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {TIME_FORMATS.map((fmt) => {
                  const selected = draft.time === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      disabled={!editMode}
                      onClick={() => setDraft((d) => ({ ...d, time: fmt }))}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[14px] font-medium transition-colors h-10 ${
                        selected
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 bg-white text-gray-600'
                      } ${editMode ? 'cursor-pointer hover:border-indigo-300' : 'cursor-default'}`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected ? 'border-indigo-500' : 'border-gray-300'
                        }`}
                      >
                        {selected && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                      </span>
                      {getTimeFormatLabel(fmt)}
                      {!editMode && selected && (
                        <span className="ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500 text-white">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date format */}
            <div>
              <p className="text-[13px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                Date Format <span className="text-red-500">*</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {DATE_FORMATS.map((fmt) => {
                  const selected = draft.date === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      disabled={!editMode}
                      onClick={() => setDraft((d) => ({ ...d, date: fmt }))}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[14px] font-medium transition-colors h-10 ${
                        selected
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 bg-white text-gray-600'
                      } ${editMode ? 'cursor-pointer hover:border-indigo-300' : 'cursor-default'}`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected ? 'border-indigo-500' : 'border-gray-300'
                        }`}
                      >
                        {selected && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                      </span>
                      {fmt}
                      {!editMode && selected && (
                        <span className="ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500 text-white">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
