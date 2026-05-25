import { describe, it, expect } from 'vitest';
import { formatStageLabel } from '../format';

describe('formatStageLabel', () => {
  it('returns "" for null / undefined / empty', () => {
    expect(formatStageLabel(null)).toBe('');
    expect(formatStageLabel(undefined)).toBe('');
    expect(formatStageLabel('')).toBe('');
  });

  it('uses overrides for multi-word Medsolve stages', () => {
    expect(formatStageLabel('STAGE_2_COMPLIANCE')).toBe('Stage 2 Compliance');
    expect(formatStageLabel('SENT_TO_CLIENT')).toBe('Sent to Client');
    expect(formatStageLabel('CLIENT_INTERVIEW')).toBe('Client Interview');
    expect(formatStageLabel('REFERENCE_CHECK')).toBe('Reference Check');
    expect(formatStageLabel('PANEL_INTERVIEW')).toBe('Panel Interview');
    expect(formatStageLabel('STAKEHOLDER_REVIEW')).toBe('Stakeholder Review');
    expect(formatStageLabel('DBS')).toBe('DBS');
  });

  it('accepts lower-case slug form (toolbar uses lower-case today)', () => {
    expect(formatStageLabel('stage_2_compliance')).toBe('Stage 2 Compliance');
    expect(formatStageLabel('sent_to_client')).toBe('Sent to Client');
  });

  it('falls back to Title-Case-from-snake-case for stages without an override', () => {
    expect(formatStageLabel('APPLIED')).toBe('Applied');
    expect(formatStageLabel('SCREENING')).toBe('Screening');
    expect(formatStageLabel('OFFER')).toBe('Offer');
    expect(formatStageLabel('HIRED')).toBe('Hired');
    expect(formatStageLabel('TRAINING')).toBe('Training');
  });

  it('handles multi-segment unknown stages via the fallback', () => {
    expect(formatStageLabel('SOME_FUTURE_STAGE')).toBe('Some Future Stage');
  });
});
