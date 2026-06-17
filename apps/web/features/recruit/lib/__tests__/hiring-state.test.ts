import { describe, it, expect } from 'vitest';
import { getHiringState } from '../hiring-state';

describe('getHiringState', () => {
  it('returns empty when headcount is 0', () => {
    expect(getHiringState(0, 0, 0)).toBe('empty');
  });

  it('returns empty when pct is 0', () => {
    expect(getHiringState(0, 10, 0)).toBe('empty');
  });

  it('returns in-progress when pct is below 80', () => {
    expect(getHiringState(3, 10, 30)).toBe('in-progress');
  });

  it('returns nearly-full when pct is 80 or above but not filled', () => {
    expect(getHiringState(8, 10, 80)).toBe('nearly-full');
    expect(getHiringState(9, 10, 90)).toBe('nearly-full');
  });

  it('returns filled when hiredCount equals headcount', () => {
    expect(getHiringState(10, 10, 100)).toBe('filled');
  });

  it('returns over when hiredCount exceeds headcount', () => {
    expect(getHiringState(12, 10, 120)).toBe('over');
  });
});
