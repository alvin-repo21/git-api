'use client';

import { useId, useState } from 'react';
import { ChevronsUpDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { Popover, PopoverTrigger, PopoverContent } from '../primitives/popover';
import { Command, CommandInput, CommandList, CommandItem } from '../primitives/command';

export interface ComboboxProps<T> {
  items: T[];
  /** The selected item — may be absent from `items` once search filters it out. */
  selectedItem: T | null;
  onValueChange: (key: string, item: T) => void;
  /** Controlled search text → server-side search (no client filtering). */
  searchValue: string;
  onSearchChange: (q: string) => void;
  getItemKey: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
  /** Trigger label for the current value; called with `selectedItem`. */
  renderValue?: (item: T) => React.ReactNode;
  loading?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: React.ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
}

export function Combobox<T>({
  items,
  selectedItem,
  onValueChange,
  searchValue,
  onSearchChange,
  getItemKey,
  renderItem,
  renderValue,
  loading = false,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  emptyText = 'No results',
  disabled = false,
  invalid = false,
  className,
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const listboxId = useId();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className={cn(
            'flex h-9.5 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 text-[13px] text-left',
            'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1',
            'transition-colors disabled:cursor-not-allowed disabled:opacity-50',
            invalid ? 'border-red-400' : 'border-input hover:border-gray-300',
            className,
          )}
        >
          <span className={cn('flex-1 truncate', !selectedItem && 'text-muted-foreground')}>
            {selectedItem ? (renderValue ? renderValue(selectedItem) : null) : placeholder}
          </span>
          <ChevronsUpDown size={14} className="shrink-0 text-gray-400" />
        </button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-0">
        <Command shouldFilter={false}>
          <CommandInput
            value={searchValue}
            onValueChange={onSearchChange}
            placeholder={searchPlaceholder}
          />
          <CommandList id={listboxId}>
            {loading ? (
              <div className="px-3 py-2.5 text-[12px] text-gray-400">Searching…</div>
            ) : items.length === 0 ? (
              <div className="px-3 py-2.5 text-[12px] text-gray-400">{emptyText}</div>
            ) : (
              items.map((item) => {
                const key = getItemKey(item);
                return (
                  <CommandItem
                    key={key}
                    value={key}
                    onSelect={() => {
                      onValueChange(key, item);
                      setOpen(false);
                    }}
                  >
                    {renderItem(item)}
                  </CommandItem>
                );
              })
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
