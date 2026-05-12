'use client';

// PE-264 — Posted-to-LinkedIn badge for the job detail Overview's "Published On"
// card. When `job_postings.published_on` contains an entry that starts with
// `urn:li:` (a LinkedIn share/ugcPost URN written by the outbound worker after
// a successful share), we render a clickable badge that links to the live share
// on LinkedIn — both `urn:li:share:…` and `urn:li:ugcPost:…` plug into the
// `/feed/update/` URL pattern.

import { Badge } from '@payezy/ui';
import { ExternalLink } from 'lucide-react';

interface Props {
  /** Full LinkedIn URN, e.g. `urn:li:share:7234567890123456789`. */
  urn: string;
}

/**
 * Returns true if a `published_on` entry is a LinkedIn share URN we should
 * render as a `PostedToLinkedInBadge`. Other entries (plain board names like
 * `'indeed'`, `'reed'`) are not URNs and fall through to plain-text rendering.
 */
export function isLinkedInUrn(entry: string): boolean {
  return entry.startsWith('urn:li:')
}

/** Public LinkedIn URL for any feed-renderable URN. */
export function linkedinPublicShareUrl(urn: string): string {
  return `https://www.linkedin.com/feed/update/${urn}/`
}

export function PostedToLinkedInBadge({ urn }: Props) {
  return (
    <a
      href={linkedinPublicShareUrl(urn)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Posted to LinkedIn (${urn})`}
      className="inline-flex"
    >
      <Badge
        className="inline-flex items-center gap-1 rounded-full bg-[#dbeafe] px-3 py-1 text-[12px] font-medium text-[#0a66c2] hover:bg-[#bfdbfe]"
      >
        Posted to LinkedIn
        <ExternalLink className="h-3 w-3" />
      </Badge>
    </a>
  )
}
