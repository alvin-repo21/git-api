'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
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

/** Parse YYYY-MM-DD using local date components — avoids UTC midnight timezone shift. */
function parseISO(iso: string): { year: number; month: number } | null {
  const parts = iso.split('-');
  if (parts.length < 2) return null;
  const y = parseInt(parts[0] ?? '', 10);
  const m = parseInt(parts[1] ?? '', 10) - 1;
  if (isNaN(y) || isNaN(m) || m < 0 || m > 11) return null;
  return { year: y, month: m };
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

  const seedFromValue = value ? parseISO(value) : null;
  const [month, setMonth] = useState(seedFromValue?.month ?? today.getMonth());
  const [year, setYear] = useState(seedFromValue?.year ?? today.getFullYear());
  const [open, setOpen] = useState(false);
  const [focusedDay, setFocusedDay] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Sync displayed month/year when the value is externally updated (e.g. form reset).
  useEffect(() => {
    if (!value) return;
    const parsed = parseISO(value);
    if (parsed) {
      setMonth(parsed.month);
      setYear(parsed.year);
    }
  }, [value]);

  // When the popover opens, focus on the selected day or today (if in current month) or day 1.
  useEffect(() => {
    if (!open) { setFocusedDay(null); return; }
    if (value) {
      const parsed = parseISO(value);
      if (parsed && parsed.year === year && parsed.month === month) {
        const parts = value.split('-');
        const d = parseInt(parts[2] ?? '1', 10);
        setFocusedDay(d);
        return;
      }
    }
    if (today.getFullYear() === year && today.getMonth() === month) {
      setFocusedDay(today.getDate());
    } else {
      setFocusedDay(1);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Move DOM focus to the focused day button so keyboard events land on it.
  useEffect(() => {
    if (!open || focusedDay === null || !gridRef.current) return;
    const btn = gridRef.current.querySelector<HTMLButtonElement>(
      `[data-day="${focusedDay}"]`,
    );
    btn?.focus();
  }, [focusedDay, open, month, year]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const goToPrevMonth = useCallback(() => {
    setMonth((m) => {
      if (m === 0) { setYear((y) => y - 1); return 11; }
      return m - 1;
    });
  }, []);

  const goToNextMonth = useCallback(() => {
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
    return today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
  }

  function handleSelect(day: number) {
    onChange(toISO(year, month, day));
    setOpen(false);
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange(undefined);
  }

  function handleGridKeyDown(e: React.KeyboardEvent) {
    if (focusedDay === null) return;

    switch (e.key) {
      case 'ArrowRight': {
        e.preventDefault();
        if (focusedDay < daysInMonth) {
          setFocusedDay(focusedDay + 1);
        } else {
          goToNextMonth();
          setFocusedDay(1);
        }
        break;
      }
      case 'ArrowLeft': {
        e.preventDefault();
        if (focusedDay > 1) {
          setFocusedDay(focusedDay - 1);
        } else {
          goToPrevMonth();
          setFocusedDay(daysInPrevMonth);
        }
        break;
      }
      case 'ArrowDown': {
        e.preventDefault();
        const next = focusedDay + 7;
        if (next <= daysInMonth) {
          setFocusedDay(next);
        } else {
          goToNextMonth();
          setFocusedDay(next - daysInMonth);
        }
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        const prev = focusedDay - 7;
        if (prev >= 1) {
          setFocusedDay(prev);
        } else {
          goToPrevMonth();
          setFocusedDay(daysInPrevMonth + prev);
        }
        break;
      }
      case 'Enter':
      case ' ': {
        e.preventDefault();
        if (!isPast(focusedDay)) handleSelect(focusedDay);
        break;
      }
      case 'Escape': {
        setOpen(false);
        break;
      }
      case 'PageDown': {
        e.preventDefault();
        goToNextMonth();
        break;
      }
      case 'PageUp': {
        e.preventDefault();
        goToPrevMonth();
        break;
      }
    }
  }

  return (
    <div className="relative">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className={cn(
              'flex h-9 w-full items-center gap-2 rounded-xl border border-input bg-white px-3 text-[13px] text-left',
              'ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
              'disabled:cursor-not-allowed disabled:opacity-50 hover:border-gray-300 transition-colors',
              value ? 'pr-7' : '',
              !value && 'text-muted-foreground',
              className,
            )}
          >
            <CalendarIcon size={14} className="shrink-0 text-gray-400" />
            <span className="flex-1">{value ? toDisplay(value) : placeholder}</span>
          </button>
        </PopoverTrigger>

        <PopoverContent className="p-3 w-72" align="start">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={goToPrevMonth}
              className="p-1 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-[13px] font-semibold text-gray-800">
              {MONTHS[month]} {year}
            </span>
            <button
              type="button"
              onClick={goToNextMonth}
              className="p-1 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-1" role="row">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-[11px] font-medium text-gray-400 py-1" role="columnheader">
                {d}
              </div>
            ))}
          </div>

          {/* Day grid — keyboard nav via onKeyDown on the container */}
          <div
            ref={gridRef}
            className="grid grid-cols-7 gap-y-0.5"
            role="grid"
            aria-label={`${MONTHS[month]} ${year}`}
            onKeyDown={handleGridKeyDown}
          >
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`blank-${i}`} role="gridcell" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const past = isPast(day);
              const sel = isSelected(day);
              const tod = isToday(day);
              const focused = focusedDay === day;
              return (
                <button
                  key={day}
                  type="button"
                  role="gridcell"
                  data-day={day}
                  tabIndex={focused ? 0 : -1}
                  disabled={past}
                  aria-selected={sel}
                  aria-label={`${day} ${MONTHS[month]} ${year}${past ? ', unavailable' : ''}`}
                  onClick={() => handleSelect(day)}
                  onFocus={() => setFocusedDay(day)}
                  className={cn(
                    'flex h-8 w-full items-center justify-center rounded-lg text-[13px] font-medium transition-colors',
                    sel && 'bg-indigo-600 text-white',
                    !sel && tod && 'border border-indigo-300 text-indigo-600 bg-indigo-50',
                    !sel && !tod && !past && 'hover:bg-gray-100 text-gray-700',
                    past && 'text-gray-300 cursor-not-allowed',
                    focused && !sel && !past && 'ring-2 ring-indigo-400 ring-offset-1',
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>

      {/* Clear button — sibling of PopoverTrigger to avoid nested interactive element violation */}
      {value && !disabled && (
        <button
          type="button"
          aria-label="Clear date"
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 text-gray-300 hover:text-gray-500 transition-colors"
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}
