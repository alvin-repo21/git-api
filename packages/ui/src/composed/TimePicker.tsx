'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { Popover, PopoverTrigger, PopoverContent } from '../primitives/popover';

export interface TimePickerProps {
  value?: string | undefined;
  onChange: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Controls whether the picker shows a 12-hour (AM/PM) or 24-hour grid.
   *  Pass the tenant's timeFormat setting. Defaults to '24_hour'. */
  timeFormat?: '12_hour' | '24_hour';
  className?: string;
}

const HOURS_24 = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const HOURS_12 = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const BASE_MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

/** '14' → { display: '02', period: 'PM' } */
function to12h(hour24Str: string): { display: string; period: 'AM' | 'PM' } {
  const h = parseInt(hour24Str, 10);
  const period = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 || 12;
  return { display: String(h12).padStart(2, '0'), period };
}

/** ('02', 'PM') → '14' */
function to24hStr(hour12Str: string, period: 'AM' | 'PM'): string {
  let h = parseInt(hour12Str, 10) % 12;
  if (period === 'PM') h += 12;
  return String(h).padStart(2, '0');
}

function displayTrigger(value: string, timeFormat: '12_hour' | '24_hour'): string {
  if (timeFormat !== '12_hour') return value;
  const parts = value.split(':');
  const h24 = parts[0] ?? '00';
  const m = parts[1] ?? '00';
  const { display, period } = to12h(h24);
  return `${display}:${m} ${period}`;
}

function ScrollColumn({
  items,
  selected,
  onSelect,
}: {
  items: string[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const idx = items.indexOf(selected);
    if (idx !== -1 && containerRef.current) {
      const item = containerRef.current.children[idx] as HTMLElement | undefined;
      item?.scrollIntoView({ block: 'nearest' });
    }
  }, [selected, items]);

  return (
    <div ref={containerRef} className="h-48 overflow-y-auto space-y-0.5 pr-1">
      {items.map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onSelect(v)}
          className={cn(
            'w-full text-center text-[13px] font-medium py-1.5 rounded-lg transition-colors',
            selected === v ? 'bg-indigo-600 text-white' : 'hover:bg-gray-100 text-gray-700',
          )}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

export function TimePicker({
  value,
  onChange,
  placeholder = 'Select time',
  disabled,
  timeFormat = '24_hour',
  className,
}: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const is12h = timeFormat === '12_hour';

  const parts = value ? value.split(':') : [];
  const hour24 = parts[0] ?? '';
  const selectedMinute = parts[1] ?? '';

  // Derive the 12h display hour and AM/PM from the stored 24h value.
  const { display: selectedHour12, period: selectedPeriod } = hour24
    ? to12h(hour24)
    : { display: '', period: 'AM' as const };

  // Include the current value's minute even if it's not on the 5-min grid,
  // so existing values can be read back and re-selected without data loss.
  const effectiveMinutes = useMemo(() => {
    if (selectedMinute && !BASE_MINUTES.includes(selectedMinute)) {
      return [...BASE_MINUTES, selectedMinute].sort();
    }
    return BASE_MINUTES;
  }, [selectedMinute]);

  function pickHour(h: string) {
    const resolvedH = is12h ? to24hStr(h, selectedPeriod as 'AM' | 'PM') : h;
    onChange(`${resolvedH}:${selectedMinute || '00'}`);
  }

  function pickMinute(m: string) {
    const fallbackH = String(new Date().getHours()).padStart(2, '0');
    onChange(`${hour24 || fallbackH}:${m}`);
  }

  function pickPeriod(p: 'AM' | 'PM') {
    if (!hour24) return;
    const newH = to24hStr(selectedHour12, p);
    onChange(`${newH}:${selectedMinute || '00'}`);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            'flex h-9 w-full items-center gap-2 rounded-xl border border-input bg-white px-3 text-[13px] text-left',
            'ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-50 hover:border-gray-300 transition-colors',
            !value && 'text-muted-foreground',
            className,
          )}
        >
          <Clock size={14} className="shrink-0 text-gray-400" />
          <span>{value ? displayTrigger(value, timeFormat) : placeholder}</span>
        </button>
      </PopoverTrigger>

      <PopoverContent className={cn('p-3', is12h ? 'w-64' : 'w-52')} align="start">
        <div className="flex gap-3">
          <div className="flex-1">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide text-center mb-1.5">
              Hour
            </p>
            <ScrollColumn
              items={is12h ? HOURS_12 : HOURS_24}
              selected={is12h ? selectedHour12 : hour24}
              onSelect={pickHour}
            />
          </div>

          <div className="flex items-center pt-6 text-gray-300 font-bold text-lg select-none">
            :
          </div>

          <div className="flex-1">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide text-center mb-1.5">
              Min
            </p>
            <ScrollColumn items={effectiveMinutes} selected={selectedMinute} onSelect={pickMinute} />
          </div>

          {is12h && (
            <div className="flex flex-col gap-1 justify-center pt-6">
              {(['AM', 'PM'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => pickPeriod(p)}
                  className={cn(
                    'px-2 py-1.5 rounded-lg text-[12px] font-semibold transition-colors',
                    selectedPeriod === p
                      ? 'bg-indigo-600 text-white'
                      : 'hover:bg-gray-100 text-gray-600',
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
