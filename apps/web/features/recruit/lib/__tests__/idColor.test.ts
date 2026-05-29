import { describe, it, expect } from 'vitest';

import { idToHslColor } from '@payezy/ui';

describe('idToHslColor', () => {
  it('returns a valid HSL string with saturation 60% and lightness 50%', () => {
    const color = idToHslColor('00000000-0000-0000-0000-000000000001');
    expect(color).toMatch(/^hsl\(\d+ 60% 50%\)$/);
  });

  it('is deterministic — same input yields the same colour', () => {
    const id = '00000000-0000-0000-0000-000000000abc';
    const a = idToHslColor(id);
    const b = idToHslColor(id);
    expect(a).toBe(b);
  });

  it('different UUIDs yield different hues (high entropy across realistic branch sizes)', () => {
    // 30 UUIDs that differ by suffix only — same prefix is the realistic case
    // for sequentially generated team_members records.
    const ids = Array.from({ length: 30 }, (_, i) =>
      `00000000-0000-0000-0000-${i.toString(16).padStart(12, '0')}`,
    );
    const colors = new Set(ids.map(idToHslColor));
    // Expect at least 25 distinct shades — proves the hash spreads well.
    expect(colors.size).toBeGreaterThanOrEqual(25);
  });

  it('hue is in the 0-359 range', () => {
    const ids = [
      'a', 'ab', 'abc', '00000000-0000-0000-0000-000000000000',
      '11111111-1111-1111-1111-111111111111',
    ];
    for (const id of ids) {
      const color = idToHslColor(id);
      const match = color.match(/^hsl\((\d+) /);
      expect(match).not.toBeNull();
      const hue = Number(match![1]);
      expect(hue).toBeGreaterThanOrEqual(0);
      expect(hue).toBeLessThan(360);
    }
  });
});
