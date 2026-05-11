'use client';

import { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { Popover, PopoverTrigger, PopoverContent } from '../primitives/popover';

export interface TimePickerProps {
  value?: string | undefined;
  onChange: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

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
            selected === v
              ? 'bg-indigo-600 text-white'
              : 'hover:bg-gray-100 text-gray-700',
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
  className,
}: TimePickerProps) {
  const [open, setOpen] = useState(false);

  const parts = value ? value.split(':') : [];
  const selectedHour = parts[0] ?? '';
  const selectedMinute = parts[1] ?? '';

  function pickHour(h: string) {
    onChange(`${h}:${selectedMinute || '00'}`);
  }

  function pickMinute(m: string) {
    onChange(`${selectedHour || '09'}:${m}`);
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
          <span>{value || placeholder}</span>
        </button>
      </PopoverTrigger>

      <PopoverContent className="p-3 w-52" align="start">
        <div className="flex gap-3">
          <div className="flex-1">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide text-center mb-1.5">
              Hour
            </p>
            <ScrollColumn items={HOURS} selected={selectedHour} onSelect={pickHour} />
          </div>

          <div className="flex items-center pt-6 text-gray-300 font-bold text-lg select-none">
            :
          </div>

          <div className="flex-1">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide text-center mb-1.5">
              Min
            </p>
            <ScrollColumn items={MINUTES} selected={selectedMinute} onSelect={pickMinute} />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
