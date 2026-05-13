export function getInitials(title: string | undefined | null): string {
  if (!title) return '';
  return title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();
}

export function deptGradient(name: string | null | undefined): [string, string] {
  const n = name || '';
  const palettes: [string, string][] = [
    ['#6366f1', '#8b5cf6'],
    ['#cc9b1d', '#6366f1'],
    ['#10b981', '#059669'],
    ['#fbbf24', '#a78bfa'],
    ['#2ebd89', '#06b6d4'],
    ['#8b5cf6', '#7c3aed'],
    ['#06b6d4', '#0891b2'],
    ['#f97316', '#ea580c'],
  ];
  let h = 0;
  for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) & 0xffff;
  return palettes[h % palettes.length] ?? ['#6366f1', '#8b5cf6'];
}
