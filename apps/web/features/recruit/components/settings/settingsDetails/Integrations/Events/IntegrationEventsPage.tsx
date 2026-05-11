/**
 * PE-262 — /settings/integrations/events page.
 *
 * Admin-only (recruit:integrations:manage). Lists `integration_events` with
 * provider / direction / status / integrationId filters and offset
 * pagination. Filter + page state lives in the URL via `nuqs` so back/forward
 * and shareable links work.
 *
 * Permission gating is enforced in two places:
 *   1. Page-level short-circuit before any query runs.
 *   2. The hook's retry guard already drops 401/403 silently (belt-and-braces
 *      for any role drift between client + server).
 */

'use client';

import { useMemo, useState } from 'react';
import { useQueryState, parseAsInteger, parseAsString } from 'nuqs';
import { ChevronLeft, ChevronRight, Activity } from 'lucide-react';
import type {
  IntegrationEventDirection,
  IntegrationEventListItem,
  IntegrationEventStatus,
  IntegrationProvider,
} from '@payezy/contracts';
import {
  INTEGRATION_EVENT_DIRECTIONS,
  INTEGRATION_EVENT_STATUSES,
  INTEGRATION_PROVIDERS,
} from '@payezy/contracts';

import { useIntegrationEvents } from '@/features/recruit/hooks/useIntegrationEvents';
import { useAuthStore } from '@/features/recruit/stores/authStore';

import { hasIntegrationsManage } from '../permissions';

import EventDetailDrawer from './EventDetailDrawer';
import EventsFilterBar from './EventsFilterBar';
import EventsTable from './EventsTable';

const PAGE_SIZE = 50;

function isProvider(v: string): v is IntegrationProvider {
  return (INTEGRATION_PROVIDERS as readonly string[]).includes(v);
}
function isDirection(v: string): v is IntegrationEventDirection {
  return (INTEGRATION_EVENT_DIRECTIONS as readonly string[]).includes(v);
}
function isStatus(v: string): v is IntegrationEventStatus {
  return (INTEGRATION_EVENT_STATUSES as readonly string[]).includes(v);
}

export default function IntegrationEventsPage() {
  const role = useAuthStore((s) => s.activeRole?.role ?? null);
  const isCompanyAdmin = useAuthStore((s) => s.isCompanyAdmin);
  const canView = hasIntegrationsManage(role, isCompanyAdmin);

  if (!canView) {
    return <NoPermissionState />;
  }

  return <IntegrationEventsAuthorized />;
}

function IntegrationEventsAuthorized() {
  const [providerRaw, setProvider] = useQueryState('provider', parseAsString.withDefault(''));
  const [directionRaw, setDirection] = useQueryState('direction', parseAsString.withDefault(''));
  const [statusRaw, setStatus] = useQueryState('status', parseAsString.withDefault(''));
  const [integrationId, setIntegrationId] = useQueryState(
    'integrationId',
    parseAsString.withDefault(''),
  );
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));

  const provider: IntegrationProvider | '' = providerRaw && isProvider(providerRaw) ? providerRaw : '';
  const direction: IntegrationEventDirection | '' =
    directionRaw && isDirection(directionRaw) ? directionRaw : '';
  const status: IntegrationEventStatus | '' = statusRaw && isStatus(statusRaw) ? statusRaw : '';

  const offset = Math.max(page - 1, 0) * PAGE_SIZE;
  const query = useIntegrationEvents({
    ...(provider ? { provider } : {}),
    ...(direction ? { direction } : {}),
    ...(status ? { status } : {}),
    ...(integrationId ? { tenantIntegrationId: integrationId } : {}),
    limit: PAGE_SIZE,
    offset,
  });

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const selectedEvent: IntegrationEventListItem | undefined = useMemo(
    () => query.data?.events.find((e) => e.id === selectedEventId),
    [query.data, selectedEventId],
  );

  const activeFilterCount = useMemo(
    () => [provider, direction, status, integrationId].filter((v) => v !== '').length,
    [provider, direction, status, integrationId],
  );

  const totalPages = useMemo(() => {
    const total = query.data?.total ?? 0;
    return Math.max(1, Math.ceil(total / PAGE_SIZE));
  }, [query.data?.total]);

  const clearAll = (): void => {
    void setProvider('');
    void setDirection('');
    void setStatus('');
    void setIntegrationId('');
    void setPage(1);
  };

  return (
    <div className="max-w-[1200px] mx-auto">
      <Header />

      <EventsFilterBar
        provider={provider}
        onProviderChange={(v) => {
          void setProvider(v);
          void setPage(1);
        }}
        direction={direction}
        onDirectionChange={(v) => {
          void setDirection(v);
          void setPage(1);
        }}
        status={status}
        onStatusChange={(v) => {
          void setStatus(v);
          void setPage(1);
        }}
        integrationId={integrationId}
        onIntegrationIdChange={(v) => {
          void setIntegrationId(v);
          void setPage(1);
        }}
        activeFilterCount={activeFilterCount}
        onClearAll={clearAll}
      />

      {query.isLoading && <LoadingState />}
      {query.isError && <ErrorState error={query.error} />}
      {query.isSuccess && query.data.events.length === 0 && <EmptyState />}
      {query.isSuccess && query.data.events.length > 0 && (
        <>
          <EventsTable events={query.data.events} onRowClick={setSelectedEventId} />
          <Pagination
            page={page}
            totalPages={totalPages}
            total={query.data.total}
            onChange={(p) => void setPage(p)}
          />
        </>
      )}

      {selectedEvent && (
        <EventDetailDrawer
          event={selectedEvent}
          onClose={() => setSelectedEventId(null)}
        />
      )}
    </div>
  );
}

function Header() {
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
        <Activity size={22} className="text-indigo-600" />
      </div>
      <div>
        <h1 className="text-[18px] font-bold text-slate-900">Integration Events</h1>
        <p className="text-[12px] text-slate-500">
          Recent inbound + outbound activity across all connected providers. Admin only.
        </p>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6">
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-10 bg-slate-100 rounded-md animate-pulse" />
        ))}
      </div>
    </div>
  );
}

function ErrorState({ error }: { error: unknown }) {
  const code = (error as { statusCode?: number })?.statusCode;
  const message =
    code === 403
      ? "You don't have permission to view integration events."
      : 'Could not load integration events. Please try again.';
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <p className="text-[13px] font-medium text-slate-600">{message}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <Activity size={28} className="mx-auto mb-2 text-slate-300" />
      <p className="text-[14px] font-semibold text-slate-700">No integration activity yet</p>
      <p className="text-[12px] text-slate-500 mt-1">
        Events appear here whenever a provider sync runs or a webhook arrives.
      </p>
    </div>
  );
}

function NoPermissionState() {
  return (
    <div className="max-w-[1200px] mx-auto">
      <Header />
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
        <Activity size={28} className="mx-auto mb-2 text-slate-300" />
        <p className="text-[14px] font-semibold text-slate-700">Admin access required</p>
        <p className="text-[12px] text-slate-500 mt-1">
          The integration events log is restricted to administrators.
        </p>
      </div>
    </div>
  );
}

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onChange: (page: number) => void;
}

function Pagination({ page, totalPages, total, onChange }: PaginationProps) {
  if (totalPages <= 1) {
    return (
      <div className="mt-3 text-[12px] text-slate-500 text-right">
        {total} {total === 1 ? 'event' : 'events'}
      </div>
    );
  }
  return (
    <div className="mt-3 flex items-center justify-between">
      <span className="text-[12px] text-slate-500">
        Page {page} of {totalPages} · {total} events
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onChange(Math.max(page - 1, 1))}
          className="inline-flex items-center gap-1 px-2 py-1 text-[12px] text-slate-600 border border-slate-200 rounded-md disabled:opacity-40"
        >
          <ChevronLeft size={14} />
          Prev
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onChange(Math.min(page + 1, totalPages))}
          className="inline-flex items-center gap-1 px-2 py-1 text-[12px] text-slate-600 border border-slate-200 rounded-md disabled:opacity-40"
        >
          Next
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
