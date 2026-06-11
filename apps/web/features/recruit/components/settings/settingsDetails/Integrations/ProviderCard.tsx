/**
 * PE-261 — Single integration provider card.
 *
 * Visual contract (matches the bolt.host prototype):
 *   - Colored icon tile top-left + StatusBadge top-right
 *   - Display name + category sublabel
 *   - Description (1-2 lines)
 *   - When connected: separator + two stat chips (usage stat + last sync)
 *   - Footer row: primary CTA + overflow menu
 *
 * CTA logic (driven by `status` + `meta.enabled`):
 *   CONNECTED              → "Configure" (opens drawer)
 *   EXPIRED                → "Reconnect" (re-runs authorize flow)
 *   ERROR | REVOKED        → "Reconnect" (same flow — gives the user a path)
 *   NOT_CONNECTED + enabled → "Connect"
 *   NOT_CONNECTED + !enabled → "Coming soon" (disabled)
 *
 * Permission gating: `canManage=false` hides every action button + overflow
 * menu so a `:read`-only user gets a view-only card.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MoreHorizontal } from 'lucide-react';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  StatusBadge,
} from '@payezy/ui';
import type { ProviderListItem } from '@payezy/contracts';

import ConfirmDialog from '../Team/ConfirmDialog';
import { CATEGORY_LABELS } from './integration-feature-flags';

interface ProviderCardProps {
  item: ProviderListItem;
  canManage: boolean;
  busy?: boolean;
  onConnect: () => void;
  onConfigure: () => void;
  onDisconnect: () => void;
}

export default function ProviderCard({
  item,
  canManage,
  busy = false,
  onConnect,
  onConfigure,
  onDisconnect,
}: ProviderCardProps) {
  const router = useRouter();
  // PE-284 follow-up: in-app confirm modal instead of native window.confirm() —
  // matches the team-member deactivate pattern + the rest of the app's
  // dialog styling.
  const [confirmDisconnectOpen, setConfirmDisconnectOpen] = useState(false);
  const handleViewActivity = (): void => {
    // PE-262 — deep-link to the admin events page pre-filtered to this
    // provider. ProviderListItem doesn't carry the integration row id so
    // we filter by provider key — the events list still narrows usefully.
    router.push(`/recruit/settings/integrations/events?provider=${item.key}`);
  };
  const cta = pickCta(item);
  const isConnected = item.status === 'CONNECTED';
  // PE-287: derived providers (Google Meet ← Google Calendar) render a
  // simplified footer — no Configure, no Disconnect; Connect routes to source.
  const isDerived = Boolean(item.derivedFrom);
  const accentClass = isConnected
    ? 'border-l-4 border-l-emerald-500'
    : item.status === 'EXPIRED'
      ? 'border-l-4 border-l-amber-500'
      : item.status === 'ERROR' || item.status === 'REVOKED'
        ? 'border-l-4 border-l-rose-500'
        : '';

  return (
    <div
      // PE-284 follow-up: `h-full` forces the card to stretch to the tallest
      // sibling in the grid. Without it, Connected cards (which carry an extra
      // stat-chip row and an overflow menu) ended up visibly taller than
      // Not-Connected siblings in the same row.
      className={`rounded-2xl border border-slate-100 ${accentClass} bg-white p-5 flex flex-col gap-3 h-full hover:border-indigo-200 hover:shadow-sm transition-all`}
      data-testid={`provider-card-${item.key}`}
    >
      <div className="flex items-start justify-between">
        <ProviderIcon item={item} />
        <StatusBadge status={item.status} />
      </div>

      <div>
        <h3 className="text-[15px] font-bold text-slate-900">{item.displayName}</h3>
        <p className="text-[11px] text-slate-500">{CATEGORY_LABELS[item.category]}</p>
      </div>

      <p className="text-[13px] text-slate-600 leading-snug line-clamp-2">{item.description}</p>

      {isConnected && (item.statLabel || item.lastSyncAt) && (
        <div className="flex gap-2 pt-3 border-t border-slate-100 flex-wrap">
          {item.statLabel && <Chip>{item.statLabel}</Chip>}
          {item.lastSyncAt && <Chip>{formatShortDate(item.lastSyncAt)}</Chip>}
        </div>
      )}

      {/* PE-286 — show the connected account (e.g. the Apple ID / OAuth email)
          for non-derived providers. Derived providers show theirs in the footer. */}
      {isConnected && !isDerived && item.accountLabel && (
        <p className="text-[12px] text-slate-500 truncate" title={item.accountLabel}>
          Connected as {item.accountLabel}
        </p>
      )}

      {canManage && isDerived && (
        // PE-287: Google Meet is a derived provider — it shares Google
        // Calendar's OAuth grant. When connected it has no Configure (no
        // settings of its own) and no Disconnect (you disconnect via the
        // Google Calendar card). When not connected, Connect routes to the
        // source provider's flow (wired by the parent via derivedFrom).
        <div className="flex items-center justify-between gap-2 mt-auto pt-2">
          {isConnected ? (
            <span className="text-[12px] text-slate-500">
              {item.accountLabel ?? 'Connected via Google Calendar'}
            </span>
          ) : (
            <CtaButton cta="CONNECT" busy={busy} onConnect={onConnect} onConfigure={onConfigure} />
          )}
        </div>
      )}

      {canManage && !isDerived && (
        <div className="flex items-center justify-between gap-2 mt-auto pt-2">
          <CtaButton cta={cta} busy={busy} onConnect={onConnect} onConfigure={onConfigure} />
          {isConnected && (
            <OverflowMenu
              onDisconnect={() => setConfirmDisconnectOpen(true)}
              onViewActivity={handleViewActivity}
            />
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmDisconnectOpen}
        tone="danger"
        title={`Disconnect ${item.displayName}?`}
        description="You can reconnect any time. Existing synced events on the provider's side are not affected, but new interview events will stop syncing."
        confirmLabel="Disconnect"
        isPending={busy}
        onConfirm={() => {
          setConfirmDisconnectOpen(false);
          onDisconnect();
        }}
        onClose={() => setConfirmDisconnectOpen(false)}
      />
    </div>
  );
}

// ── icon ─────────────────────────────────────────────────────────────────────

function ProviderIcon({ item }: { item: ProviderListItem }) {
  // v1 ships simple coloured letter tiles instead of brand SVGs to avoid
  // licensing complications; per-provider SVGs land alongside each provider's
  // own integration story (LinkedIn = PE-264, etc).
  const tint = TINT_BY_PROVIDER[item.key] ?? 'bg-slate-100 text-slate-600';
  const letter = item.displayName.charAt(0).toUpperCase();
  return (
    <div
      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-[15px] ${tint}`}
      aria-hidden="true"
    >
      {letter}
    </div>
  );
}

const TINT_BY_PROVIDER: Record<string, string> = {
  LINKEDIN: 'bg-blue-50 text-blue-700',
  INDEED: 'bg-indigo-50 text-indigo-700',
  REED: 'bg-red-50 text-red-700',
  CV_LIBRARY: 'bg-orange-50 text-orange-700',
  GLASSDOOR: 'bg-emerald-50 text-emerald-700',
  TOTALJOBS: 'bg-violet-50 text-violet-700',
  GOOGLE_CALENDAR: 'bg-blue-50 text-blue-700',
  MICROSOFT_OUTLOOK: 'bg-sky-50 text-sky-700',
  ICLOUD_CALENDAR: 'bg-slate-100 text-slate-700',
  ZOOM: 'bg-blue-50 text-blue-700',
  MS_TEAMS: 'bg-violet-50 text-violet-700',
  GOOGLE_MEET: 'bg-emerald-50 text-emerald-700',
};

// ── CTA logic ────────────────────────────────────────────────────────────────

type Cta = 'CONFIGURE' | 'RECONNECT' | 'CONNECT' | 'COMING_SOON';

function pickCta(item: ProviderListItem): Cta {
  if (item.status === 'CONNECTED') return 'CONFIGURE';
  if (item.status === 'EXPIRED' || item.status === 'ERROR' || item.status === 'REVOKED')
    return 'RECONNECT';
  return item.enabled ? 'CONNECT' : 'COMING_SOON';
}

interface CtaButtonProps {
  cta: Cta;
  busy: boolean;
  onConnect: () => void;
  onConfigure: () => void;
}

function CtaButton({ cta, busy, onConnect, onConfigure }: CtaButtonProps) {
  if (cta === 'COMING_SOON') {
    return (
      <Button variant="outline" disabled className="text-[12px] h-8 px-3">
        Coming soon
      </Button>
    );
  }
  if (cta === 'CONFIGURE') {
    return (
      <Button variant="outline" onClick={onConfigure} disabled={busy} className="text-[12px] h-8 px-3">
        Configure
      </Button>
    );
  }
  // CONNECT or RECONNECT
  return (
    <Button
      variant="primary"
      onClick={onConnect}
      disabled={busy}
      className="text-[12px] h-8 px-3"
    >
      {cta === 'RECONNECT' ? 'Reconnect' : 'Connect'}
    </Button>
  );
}

function OverflowMenu({
  onDisconnect,
  onViewActivity,
}: {
  // PE-284 follow-up: onDisconnect now opens the in-app ConfirmDialog managed
  // by ProviderCard rather than firing the native confirm prompt. The menu
  // itself stays a pure dispatcher.
  onDisconnect: () => void;
  onViewActivity: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="w-8 h-8 p-0" aria-label="More actions">
          <MoreHorizontal size={16} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onViewActivity}>View activity</DropdownMenuItem>
        <DropdownMenuItem
          onSelect={onDisconnect}
          className="text-rose-600 focus:text-rose-700"
        >
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ── small helpers ────────────────────────────────────────────────────────────

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
      {children}
    </span>
  );
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '–';
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(d);
}
