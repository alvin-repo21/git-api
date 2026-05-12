/**
 * PE-262 — Integration Events table.
 *
 * Native `<table>` (per JobListView precedent — no @tanstack/react-table for
 * this surface; the rows are simple and the page is admin-only so column
 * virtualisation is overkill). Columns: time, provider, direction, event
 * type, status, correlation id, external event id, error message.
 *
 * Clicking a row signals the page to open the detail drawer.
 */

'use client';

import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { StatusBadge } from '@payezy/ui';
import type { IntegrationEventListItem } from '@payezy/contracts';

interface EventsTableProps {
  events: readonly IntegrationEventListItem[];
  onRowClick: (eventId: string) => void;
}

export default function EventsTable({ events, onRowClick }: EventsTableProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="bg-slate-50">
            <Th>Time</Th>
            <Th>Provider</Th>
            <Th>Direction</Th>
            <Th>Event type</Th>
            <Th>Status</Th>
            <Th className="hidden lg:table-cell">External event id</Th>
            <Th className="hidden xl:table-cell">Correlation id</Th>
          </tr>
        </thead>
        <tbody>
          {events.map((evt) => (
            <tr
              key={evt.id}
              onClick={() => onRowClick(evt.id)}
              className="cursor-pointer hover:bg-slate-50 border-t border-slate-100"
            >
              <Td>
                <time
                  className="text-slate-700 font-mono text-[12px]"
                  title={evt.createdAt}
                  dateTime={evt.createdAt}
                >
                  {formatTime(evt.createdAt)}
                </time>
              </Td>
              <Td>
                <span className="text-slate-700 font-medium">{evt.provider}</span>
              </Td>
              <Td>
                <DirectionPill direction={evt.direction} />
              </Td>
              <Td>
                <span className="text-slate-700 font-mono text-[12px]">{evt.eventType}</span>
              </Td>
              <Td>
                <StatusBadge status={evt.status} />
              </Td>
              <Td className="hidden lg:table-cell">
                <span className="text-slate-400 font-mono text-[11px] truncate max-w-[200px] block">
                  {evt.externalEventId ?? '—'}
                </span>
              </Td>
              <Td className="hidden xl:table-cell">
                <span className="text-slate-400 font-mono text-[11px] truncate max-w-[200px] block">
                  {evt.correlationId ?? '—'}
                </span>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      className={`text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide px-4 py-3 ${className}`}
    >
      {children}
    </th>
  );
}

function Td({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 align-top ${className}`}>{children}</td>;
}

function DirectionPill({ direction }: { direction: 'INBOUND' | 'OUTBOUND' }) {
  if (direction === 'OUTBOUND') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-700 bg-violet-50 px-2 py-0.5 rounded-full">
        <ArrowUpRight size={12} />
        Outbound
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
      <ArrowDownLeft size={12} />
      Inbound
    </span>
  );
}

// Local short formatter — "12:34:56" if today, "11 May 12:34" otherwise.
// Matches the SummaryCards inline-formatter pattern (no date-fns dependency
// for a single use site).
function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const now = new Date();
  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (isToday) {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(d);
  }
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
}
