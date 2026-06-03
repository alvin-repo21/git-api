export function getInitials(title: string | undefined | null): string {
  if (!title) return '';
  return title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();
}

export function formatCandidateName(c: {
  firstName: string;
  middleName?: string | null;
  lastName: string;
}): string {
  return [c.firstName, c.middleName, c.lastName].filter(Boolean).join(' ');
}

export function formatCandidateInitials(c: { firstName: string; lastName: string }): string {
  return `${c.firstName[0] ?? ''}${c.lastName[0] ?? ''}`.toUpperCase();
}

const CANDIDATE_GRADIENTS: [string, string][] = [
  ['#818CF8', '#60A5FA'],
  ['#F472B6', '#F87171'],
  ['#34D399', '#06B6D4'],
  ['#FBBF24', '#A78BFA'],
  ['#FB923C', '#F87171'],
  ['#4ADE80', '#22D3EE'],
];

export function candidateGradient(name: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return CANDIDATE_GRADIENTS[Math.abs(hash) % CANDIDATE_GRADIENTS.length] ?? ['#818CF8', '#60A5FA'];
}

export function deptGradient(name: string | null | undefined): [string, string] {
  const palettes: [string, string][] = [
    ['#6366f1', '#8b5cf6'], ['#cc9b1d', '#6366f1'],
    ['#10b981', '#059669'], ['#fbbf24', '#a78bfa'],
    ['#2ebd89', '#06b6d4'], ['#8b5cf6', '#7c3aed'],
    ['#06b6d4', '#0891b2'], ['#f97316', '#ea580c'],
  ];
  const n = name || '';
  let h = 0;
  for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) & 0xffff;
  return palettes[h % palettes.length] ?? ['#6366f1', '#8b5cf6'];
}

// PE-311 — canonical display labels for ApplicationStatus enum values.
// Mirrors APPLICATION_STATUS_LABELS in @payezy/contracts (bumped in 0.0.89).
// Defined locally so the frontend has no runtime dependency on an unpublished
// contracts build. Update both when stages change.
export const APPLICATION_STATUS_LABELS = {
  APPLIED:            'Applied',
  SCREENING:          'Screened',
  SENT_TO_CLIENT:     'Sent to Client',
  INTERVIEW:          'Interview',
  REFERENCE_CHECK:    'References',
  TRAINING:           'Training',
  DBS:                'DBS',
  STAGE_2_COMPLIANCE: 'Stage 2 Compliance',
  CLIENT_INTERVIEW:   'Client Interview',
  OFFER:              'Offered',
  HIRED:              'Hired',
  REJECTED:           'Rejected',
  WITHDRAWN:          'Withdrawn',
} as const satisfies Record<string, string>;

// Accepts either UPPER_CASE enum form or lower_case slug.
export function formatStageLabel(stage: string | null | undefined): string {
  if (!stage) return '';
  const key = stage.toUpperCase();
  const label = APPLICATION_STATUS_LABELS[key as keyof typeof APPLICATION_STATUS_LABELS];
  if (label) return label;
  // Fallback: Title Case for any future stage not yet in the map.
  return key
    .toLowerCase()
    .split('_')
    .map((w) => (w.length === 0 ? '' : w[0]!.toUpperCase() + w.slice(1)))
    .join(' ');
}
