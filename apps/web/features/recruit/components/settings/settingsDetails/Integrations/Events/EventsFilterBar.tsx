/**
 * PE-262 — Integration Events filter bar.
 *
 * Three Select dropdowns (Provider, Direction, Status) + an integration id
 * input + a Clear button. State is owned by the parent page (URL-driven via
 * nuqs) — this component is purely presentational.
 *
 * Mirrors the ApplicantsFilterBar shape (Select primitives from @payezy/ui)
 * so users get a consistent filter experience across recruit settings.
 */

'use client';

import { X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@payezy/ui';
import {
  INTEGRATION_EVENT_DIRECTIONS,
  INTEGRATION_EVENT_STATUSES,
  INTEGRATION_PROVIDERS,
  type IntegrationEventDirection,
  type IntegrationEventStatus,
  type IntegrationProvider,
} from '@payezy/contracts';

interface EventsFilterBarProps {
  provider: IntegrationProvider | '';
  onProviderChange: (value: IntegrationProvider | '') => void;
  direction: IntegrationEventDirection | '';
  onDirectionChange: (value: IntegrationEventDirection | '') => void;
  status: IntegrationEventStatus | '';
  onStatusChange: (value: IntegrationEventStatus | '') => void;
  integrationId: string;
  onIntegrationIdChange: (value: string) => void;
  activeFilterCount: number;
  onClearAll: () => void;
}

const ALL = '__all__';

export default function EventsFilterBar({
  provider,
  onProviderChange,
  direction,
  onDirectionChange,
  status,
  onStatusChange,
  integrationId,
  onIntegrationIdChange,
  activeFilterCount,
  onClearAll,
}: EventsFilterBarProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap mb-4">
      {/* Provider */}
      <Select
        value={provider === '' ? ALL : provider}
        onValueChange={(v) => onProviderChange(v === ALL ? '' : (v as IntegrationProvider))}
      >
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Provider" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All providers</SelectItem>
          {INTEGRATION_PROVIDERS.map((p) => (
            <SelectItem key={p} value={p}>
              {p}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Direction */}
      <Select
        value={direction === '' ? ALL : direction}
        onValueChange={(v) =>
          onDirectionChange(v === ALL ? '' : (v as IntegrationEventDirection))
        }
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Direction" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Any direction</SelectItem>
          {INTEGRATION_EVENT_DIRECTIONS.map((d) => (
            <SelectItem key={d} value={d}>
              {d.charAt(0) + d.slice(1).toLowerCase()}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Status */}
      <Select
        value={status === '' ? ALL : status}
        onValueChange={(v) => onStatusChange(v === ALL ? '' : (v as IntegrationEventStatus))}
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Any status</SelectItem>
          {INTEGRATION_EVENT_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Integration id (free text) */}
      <input
        type="text"
        value={integrationId}
        onChange={(e) => onIntegrationIdChange(e.target.value)}
        placeholder="Integration id"
        className="h-9 px-3 text-[13px] border border-slate-200 rounded-md w-[280px] focus:outline-none focus:ring-2 focus:ring-indigo-200"
      />

      {/* Clear */}
      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-500 hover:text-slate-700"
        >
          <X size={14} />
          Clear ({activeFilterCount})
        </button>
      )}
    </div>
  );
}
