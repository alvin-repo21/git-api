/**
 * PE-288 — VideoSyncBadge.
 *
 * Shows which video provider created the meeting on the interview detail card.
 * The join URL itself is already rendered alongside (in `meetingUrl`), so this
 * component is purely attribution — "Meeting created via Zoom" etc.
 *
 * Renders one chip per provider in `videoSync`. Empty / missing object → null
 * (no badge shown). For the foreseeable provider set there's at most one entry
 * (the resolver picks one provider per interview); future-proof for multiple.
 */
'use client';

import { Video } from 'lucide-react';
import { INTEGRATION_PROVIDER_REGISTRY, type IntegrationProvider } from '@payezy/contracts';

interface VideoSyncEntry {
  externalMeetingId: string;
  joinUrl: string;
  lastSyncedAt: string;
  integrationId: string;
}

interface VideoSyncBadgeProps {
  videoSync?: Record<string, VideoSyncEntry> | undefined;
}

export default function VideoSyncBadge({ videoSync }: VideoSyncBadgeProps) {
  if (!videoSync || Object.keys(videoSync).length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {Object.keys(videoSync).map((providerKey) => {
        const meta = INTEGRATION_PROVIDER_REGISTRY[providerKey as IntegrationProvider];
        const displayName = meta?.displayName ?? providerKey;
        return (
          <span
            key={providerKey}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{ background: '#EFF6FF', color: '#1D4ED8' }}
            title={`Meeting created via ${displayName}`}
          >
            <Video size={11} aria-hidden="true" />
            via {displayName}
          </span>
        );
      })}
    </div>
  );
}
