'use client';

import { SourceCards } from './SourceCards';
import { SourceEffectiveness } from './SourceEffectiveness';
import { SourceTrend } from './SourceTrend';

export function ReportsSources() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        paddingTop: 16,
        paddingBottom: 32,
      }}
    >
      <SourceCards />
      <SourceEffectiveness />
      <SourceTrend />
    </div>
  );
}
