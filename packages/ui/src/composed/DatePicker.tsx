'use client';

import { useState, useCallback } from 'react';
import { CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { Popover, PopoverTrigger, PopoverContent } from '../primitives/popover';

export interface DatePickerProps {
  value?: string | undefined;
  onChange: (val: string | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  disablePast?: boolean;
  className?: string;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

function toDisplay(iso: string): string {
  const parts = iso.split('-');
  const y = parts[0] ?? '';
  const m = Number(parts[1] ?? 1) - 1;
  const d = parts[2] ?? '';
  return `${d} ${MONTHS[m]?.slice(0, 3) ?? ''} ${y}`;
}

function toISO(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'Pick a date',
  disabled,
  disablePast,
  className,
}: DatePickerProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const seed = value ? new Date(value) : today;
  const [month, setMonth] = useState(seed.getMonth());
  const [year, setYear] = useState(seed.getFullYear());
  const [open, setOpen] = useState(false);

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = useCallback(() => {
    setMonth((m) => {
      if (m === 0) { setYear((y) => y - 1); return 11; }
      return m - 1;
    });
  }, []);

  const nextMonth = useCallback(() => {
    setMonth((m) => {
      if (m === 11) { setYear((y) => y + 1); return 0; }
      return m + 1;
    });
  }, []);

  function isPast(day: number): boolean {
    if (!disablePast) return false;
    return new Date(year, month, day) < today;
  }

  function isSelected(day: number): boolean {
    return value === toISO(year, month, day);
  }

  function isToday(day: number): boolean {
    return (
      today.getFullYear() === year &&
      today.getMonth() === month &&
      today.getDate() === day
    );
  }

  function handleSelect(day: number) {
    onChange(toISO(year, month, day));
    setOpen(false);
  }

  function handleClear() {
    onChange(undefined);
    setOpen(false);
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
          <CalendarIcon size={14} className="shrink-0 text-gray-400" />
          <span className="flex-1">{value ? toDisplay(value) : placeholder}</span>
          {value && (
            <span
              role="button"
              aria-label="Clear date"
              onClick={(e) => { e.stopPropagation(); handleClear(); }}
              className="text-gray-300 hover:text-gray-500 transition-colors"
            >
              <X size={13} />
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent className="p-3 w-72" align="start">
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={prevMonth}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-[13px] font-semibold text-gray-800">
            {MONTHS[month]} {year}
          </span>
          <button
            type="button"
            onClick={nextMonth}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 mb-1">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-center text-[11px] font-medium text-gray-400 py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-y-0.5">
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div key={`blank-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const past = isPast(day);
            const sel = isSelected(day);
            const tod = isToday(day);
            return (
              <button
                key={day}
                type="button"
                disabled={past}
                onClick={() => handleSelect(day)}
                className={cn(
                  'flex h-8 w-full items-center justify-center rounded-lg text-[13px] font-medium transition-colors',
                  sel && 'bg-indigo-600 text-white',
                  !sel && tod && 'border border-indigo-300 text-indigo-600 bg-indigo-50',
                  !sel && !tod && !past && 'hover:bg-gray-100 text-gray-700',
                  past && 'text-gray-300 cursor-not-allowed',
                )}
              >
                {day}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
