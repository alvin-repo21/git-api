/**
 * cn — class name utility
 *
 * Combines clsx (conditional classes) with tailwind-merge (deduplication).
 * Without tailwind-merge, passing conflicting classes like "p-2 p-4" would
 * keep both — the browser applies whichever appears last in the stylesheet,
 * which is unpredictable. tailwind-merge intelligently removes the earlier
 * conflicting class, so "p-2 p-4" becomes just "p-4".
 *
 * Usage:
 *   cn('px-4 py-2', isActive && 'bg-primary', className)
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
