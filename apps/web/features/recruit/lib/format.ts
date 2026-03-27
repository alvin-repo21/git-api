export function getInitials(title: string | undefined | null): string {
  if (!title) return '';
  return title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();
}
