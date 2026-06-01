// PE-288 — VideoSyncBadge tests.
//
// The badge attributes which video provider created the interview meeting.
// Empty / missing videoSync → renders nothing; populated → one chip per
// provider with the registry's displayName.

import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import VideoSyncBadge from '../VideoSyncBadge';

const ZOOM_ENTRY = {
  externalMeetingId: '12345678901',
  joinUrl: 'https://us02web.zoom.us/j/12345678901',
  lastSyncedAt: '2026-06-01T10:00:00.000Z',
  integrationId: 'int-zoom-1',
};

describe('VideoSyncBadge', () => {
  it('renders one chip with the provider display name when videoSync has an entry', () => {
    render(<VideoSyncBadge videoSync={{ ZOOM: ZOOM_ENTRY }} />);
    expect(screen.getByText(/via Zoom/i)).toBeInTheDocument();
  });

  it('renders nothing when videoSync is undefined', () => {
    const { container } = render(<VideoSyncBadge />);
    expect(container.firstChild).toBeNull();
  });

  it('renders nothing when videoSync is an empty object', () => {
    const { container } = render(<VideoSyncBadge videoSync={{}} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders one chip per provider when multiple entries are present', () => {
    render(
      <VideoSyncBadge
        videoSync={{
          ZOOM: ZOOM_ENTRY,
          MS_TEAMS: {
            externalMeetingId: 'teams-999',
            joinUrl: 'https://teams.microsoft.com/l/m/999',
            lastSyncedAt: '2026-06-01T10:01:00.000Z',
            integrationId: 'int-teams-1',
          },
        }}
      />,
    );
    expect(screen.getByText(/via Zoom/i)).toBeInTheDocument();
    expect(screen.getByText(/via Microsoft Teams/i)).toBeInTheDocument();
  });

  it('falls back to the raw key when the provider is unknown in the registry', () => {
    render(
      <VideoSyncBadge
        videoSync={{
          NEW_VIDEO_PROVIDER: {
            externalMeetingId: 'x',
            joinUrl: 'https://x.test',
            lastSyncedAt: '2026-06-01T10:00:00.000Z',
            integrationId: 'int-x',
          },
        }}
      />,
    );
    expect(screen.getByText(/via NEW_VIDEO_PROVIDER/i)).toBeInTheDocument();
  });
});
