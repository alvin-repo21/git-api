import { describe, it, expect } from 'vitest';
import { getScenario, validate } from '../ReopenJobModal.logic';

describe('getScenario', () => {
  it('returns optional when headcount > hiredCount', () => {
    expect(getScenario(10, 7)).toBe('optional');
  });

  it('returns mandatory-equal when headcount === hiredCount', () => {
    expect(getScenario(10, 10)).toBe('mandatory-equal');
  });

  it('returns mandatory-exceeded when headcount < hiredCount', () => {
    expect(getScenario(8, 12)).toBe('mandatory-exceeded');
  });
});

describe('validate', () => {
  it('returns error for empty string', () => {
    expect(validate('', 'optional', 5)).toBeTruthy();
    expect(validate('  ', 'optional', 5)).toBeTruthy();
  });

  it('returns error for non-integer', () => {
    expect(validate('2.5', 'optional', 1)).toBeTruthy();
    expect(validate('abc', 'optional', 1)).toBeTruthy();
  });

  it('returns error for values below 1', () => {
    expect(validate('0', 'optional', 0)).toBeTruthy();
    expect(validate('-1', 'optional', 0)).toBeTruthy();
  });

  it('returns error for mandatory scenario when value <= hiredCount', () => {
    expect(validate('10', 'mandatory-equal', 10)).toBeTruthy();
    expect(validate('9', 'mandatory-equal', 10)).toBeTruthy();
    expect(validate('10', 'mandatory-exceeded', 12)).toBeTruthy();
  });

  it('returns no error for valid value in optional scenario', () => {
    expect(validate('5', 'optional', 7)).toBe('');
    expect(validate('3', 'optional', 7)).toBe('');
  });

  it('returns no error for mandatory scenario when value > hiredCount', () => {
    expect(validate('11', 'mandatory-equal', 10)).toBe('');
    expect(validate('13', 'mandatory-exceeded', 12)).toBe('');
  });
});
