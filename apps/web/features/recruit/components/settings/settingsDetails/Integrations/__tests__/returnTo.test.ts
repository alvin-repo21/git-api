import { describe, it, expect } from 'vitest';

import { safeReturnTo } from '../returnTo';

describe('safeReturnTo', () => {
  it('allows an internal recruit path with query', () => {
    expect(safeReturnTo('/recruit/jobs/abc/edit?step=publish')).toBe(
      '/recruit/jobs/abc/edit?step=publish',
    );
  });

  it('returns null for null/undefined/empty', () => {
    expect(safeReturnTo(null)).toBeNull();
    expect(safeReturnTo(undefined)).toBeNull();
    expect(safeReturnTo('')).toBeNull();
  });

  it('rejects absolute URLs', () => {
    expect(safeReturnTo('https://evil.com')).toBeNull();
    expect(safeReturnTo('http://evil.com/recruit/jobs')).toBeNull();
  });

  it('rejects protocol-relative URLs', () => {
    expect(safeReturnTo('//evil.com')).toBeNull();
  });

  it('rejects internal paths outside /recruit/', () => {
    expect(safeReturnTo('/login')).toBeNull();
    expect(safeReturnTo('/recruitX/evil')).toBeNull();
  });

  it('rejects path-traversal attempts', () => {
    expect(safeReturnTo('/recruit/../admin')).toBeNull();
    expect(safeReturnTo('/recruit/jobs/../../admin')).toBeNull();
  });
});
