export function getInitials(title: string | undefined | null): string {
  if (!title) return '';
  return title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();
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

const DEPT_GRADIENTS: [string, string][] = [
  ['#6366F1', '#8B5CF6'],
  ['#0EA5E9', '#06B6D4'],
  ['#10B981', '#34D399'],
  ['#F59E0B', '#FBBF24'],
  ['#EF4444', '#F97316'],
  ['#EC4899', '#A855F7'],
];

export function deptGradient(name: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return DEPT_GRADIENTS[Math.abs(hash) % DEPT_GRADIENTS.length] ?? ['#6366F1', '#8B5CF6'];
}
