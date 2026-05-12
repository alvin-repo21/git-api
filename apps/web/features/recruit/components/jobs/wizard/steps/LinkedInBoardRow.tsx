'use client';

// PE-264 — LinkedIn board row in the job wizard's Publishing step.
//
// Replaces the static "LinkedIn" checkbox with one that reflects the live
// connection state from useIntegrationsOverview():
//
//   CONNECTED          → checkbox enabled, "Connected as {accountLabel}" badge
//   EXPIRED            → checkbox disabled, "Reconnect to enable" deep link
//   ERROR | REVOKED    → checkbox disabled, "Reconnect to enable" deep link
//   NOT_CONNECTED      → checkbox disabled, "Connect LinkedIn to enable" deep link
//   query loading/403  → falls through to the NOT_CONNECTED branch (safe default)
//
// Other boards in PublishingStep keep the original static UX — they aren't
// backed by real integrations yet (PE-262/263/264 only delivered LinkedIn).

import Link from 'next/link';
import { ExternalLink } from 'lucide-react';

import { useIntegrationsOverview } from '../../../../hooks/useIntegrationsOverview';

interface Props {
  /** Whether the parent form's `jobBoards` array currently contains 'linkedin'. */
  selected: boolean;
  /** Called when the user clicks an enabled chip — flips selection in the form. */
  onToggle: () => void;
}

/** Settings → Integrations URL pre-focused on the LinkedIn card. */
const DEEP_LINK = '/recruit/settings/integrations?provider=LINKEDIN';

export function LinkedInBoardRow({ selected, onToggle }: Props) {
  const overview = useIntegrationsOverview();
  const linkedIn = overview.data?.byCategory?.JOB_BOARD?.find((p) => p.key === 'LINKEDIN');
  const status = linkedIn?.status ?? 'NOT_CONNECTED';
  const connected = status === 'CONNECTED';

  if (connected) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={selected}
          className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
            selected
              ? 'border-primary bg-primary/5 text-primary'
              : 'border-gray-200 text-gray-500 hover:border-gray-300'
          }`}
        >
          LinkedIn
        </button>
        {linkedIn?.accountLabel ? (
          <span className="text-[11px] text-emerald-600 font-medium">
            Connected as {linkedIn.accountLabel}
          </span>
        ) : (
          <span className="text-[11px] text-emerald-600 font-medium">Connected</span>
        )}
      </div>
    );
  }

  // Non-connected states share the same "disabled chip + deep link" treatment,
  // but vary the CTA wording so the user knows whether to connect fresh or
  // reconnect an expired/revoked/errored integration.
  const ctaLabel =
    status === 'EXPIRED' || status === 'ERROR' || status === 'REVOKED'
      ? 'Reconnect to enable'
      : 'Connect LinkedIn to enable';

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled
        aria-disabled
        title={ctaLabel}
        className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border border-gray-200 text-gray-400 cursor-not-allowed"
      >
        LinkedIn
      </button>
      <Link
        href={DEEP_LINK}
        className="inline-flex items-center gap-1 text-[11px] text-primary font-medium hover:underline"
      >
        {ctaLabel}
        <ExternalLink className="h-3 w-3" />
      </Link>
    </div>
  );
}
