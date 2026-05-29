/**
 * idToHslColor — deterministic colour from a stable string id (typically a
 * UUID). Used wherever you want a consistent per-entity accent that survives
 * page reloads, devices, and sessions without storing the colour anywhere.
 *
 * Maps a 32-bit hash to an HSL hue (0–360°) at fixed saturation 60% and
 * lightness 50%. Gives ~360 distinct shades — near-zero collisions for any
 * realistic per-tenant set under ~30 ids — without the maintenance overhead
 * of a hand-curated palette.
 *
 * Domain-agnostic: known callers include the recruit dashboard's
 * per-consultant border colour, but anything keyed off a UUID can use it.
 */

const SATURATION = 60;
const LIGHTNESS = 50;

/**
 * Stable 32-bit-ish hash from a string. Returns 0–4294967295 range,
 * deterministic for the same input. Good enough for hue selection.
 */
function hash(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (Math.imul(31, h) + id.charCodeAt(i)) | 0;
  }
  // Force unsigned 32-bit to avoid negative modulus.
  return h >>> 0;
}

/**
 * Returns an HSL CSS colour string for the given id. Deterministic — same
 * input always yields the same colour across renders, devices, sessions.
 */
export function idToHslColor(id: string): string {
  const hue = hash(id) % 360;
  return `hsl(${hue} ${SATURATION}% ${LIGHTNESS}%)`;
}
