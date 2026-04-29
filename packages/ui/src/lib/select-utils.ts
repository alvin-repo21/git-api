/**
 * Helpers for clearable Radix Select fields.
 *
 * Radix Select requires a non-empty string as `value`; it cannot represent
 * "nothing selected" with `undefined`. These utilities encapsulate the
 * sentinel pattern in one place so every clearable Select in the codebase
 * uses an identical, tested contract.
 *
 * Usage:
 *   <Select
 *     value={toSelectValue(field.value)}
 *     onValueChange={(v) => field.onChange(fromSelectValue(v))}
 *   >
 *     <SelectItem value={SELECT_NONE}>Select…</SelectItem>
 *     …
 *   </Select>
 */

/** Sentinel string passed to Radix Select when the field has no value. */
export const SELECT_NONE = '__none__' as const;
export type SelectNone = typeof SELECT_NONE;

/**
 * Maps a form field value (`string | undefined | null`) to a Radix-safe
 * string. Undefined/null fields become `SELECT_NONE`.
 */
export const toSelectValue = (v: string | undefined | null): string => v ?? SELECT_NONE;

/**
 * Maps a Radix Select change event back to a form field value.
 * `SELECT_NONE` becomes `undefined`; any real value passes through.
 */
export const fromSelectValue = (v: string): string | undefined =>
  v === SELECT_NONE ? undefined : v;
