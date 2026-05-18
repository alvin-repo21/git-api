/**
 * PE-262 — Integration event detail drawer.
 *
 * Right-side overlay matching ConfigureDrawer's z-index + dimensions. Shows
 * the full event metadata + request/response payload JSON. The list endpoint
 * intentionally omits payloads to keep responses small, so we open the
 * drawer with the row already in hand from the list — there's no second
 * endpoint to fetch on row click.
 */

'use client';

import { X } from 'lucide-react';
import { StatusBadge } from '@payezy/ui';
import type { IntegrationEventListItem } from '@payezy/contracts';

interface EventDetailDrawerProps {
  event: IntegrationEventListItem;
  /** Optional payload bodies — present when row already includes them. */
  requestPayload?: unknown;
  responsePayload?: unknown;
  onClose: () => void;
}

const PAYLOAD_PREVIEW_CAP = 8 * 1024; // 8 KB — guard against multi-MB blobs lagging the page

export default function EventDetailDrawer({
  event,
  requestPayload,
  responsePayload,
  onClose,
}: EventDetailDrawerProps) {
  return (
    <>
      <div
        className="fixed inset-0 z-60 h-full"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="fixed top-0 right-0 z-60 flex flex-col h-full bg-white shadow-2xl"
        style={{ width: 580, maxWidth: 'calc(100vw - 32px)' }}
        role="dialog"
        aria-label={`Event ${event.id} details`}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex flex-col min-w-0">
              <span className="text-[15px] font-bold text-slate-900 truncate">
                {event.eventType}
              </span>
              <span className="text-[12px] text-slate-500 truncate">
                {event.provider} · {event.direction.toLowerCase()}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Meta grid */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[12px]">
            <Field label="Status">
              <StatusBadge status={event.status} />
            </Field>
            <Field label="Created at">
              <span className="font-mono text-slate-700">{event.createdAt}</span>
            </Field>
            <Field label="Event id">
              <code className="font-mono text-[11px] text-slate-600 break-all">{event.id}</code>
            </Field>
            <Field label="Integration id">
              <code className="font-mono text-[11px] text-slate-600 break-all">
                {event.tenantIntegrationId}
              </code>
            </Field>
            <Field label="External event id">
              <code className="font-mono text-[11px] text-slate-600 break-all">
                {event.externalEventId ?? '—'}
              </code>
            </Field>
            <Field label="Correlation id">
              <code className="font-mono text-[11px] text-slate-600 break-all">
                {event.correlationId ?? '—'}
              </code>
            </Field>
          </dl>

          {/* Error */}
          {event.errorMessage && (
            <section>
              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-rose-600 mb-2">
                Error
              </h3>
              <pre className="text-[12px] font-mono text-rose-700 bg-rose-50 border border-rose-100 rounded-md p-3 whitespace-pre-wrap break-words">
                {event.errorMessage}
              </pre>
            </section>
          )}

          {/* Request payload */}
          <PayloadSection title="Request payload" payload={requestPayload} />

          {/* Response payload */}
          <PayloadSection title="Response payload" payload={responsePayload} />
        </div>
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide text-slate-500 mb-1">{label}</dt>
      <dd className="text-[12px] text-slate-800">{children}</dd>
    </div>
  );
}

function PayloadSection({ title, payload }: { title: string; payload: unknown }) {
  if (payload === undefined || payload === null) {
    return (
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
          {title}
        </h3>
        <p className="text-[12px] text-slate-400 italic">Not captured for this event.</p>
      </section>
    );
  }
  const json = JSON.stringify(payload, null, 2);
  const truncated = json.length > PAYLOAD_PREVIEW_CAP;
  const display = truncated ? json.slice(0, PAYLOAD_PREVIEW_CAP) : json;
  return (
    <section>
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
        {title}
      </h3>
      <pre className="text-[11px] font-mono text-slate-700 bg-slate-50 border border-slate-100 rounded-md p-3 whitespace-pre-wrap break-words max-h-[320px] overflow-y-auto">
        {display}
        {truncated && (
          <span className="block mt-2 text-slate-400 italic">
            … truncated at {PAYLOAD_PREVIEW_CAP} bytes
          </span>
        )}
      </pre>
    </section>
  );
}
