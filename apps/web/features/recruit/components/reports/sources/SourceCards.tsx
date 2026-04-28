'use client';

import { useReportsSources } from '@/features/recruit/hooks/useReportsSources';

const SOURCE_COLOR: Record<string, string> = {
  LINKEDIN: '#6366f1',
  INDEED: '#F59E0B',
  DIRECT: '#3B82F6',
  REED: '#EF4444',
  REFERRAL: '#10B981',
  CV_LIBRARY: '#8B5CF6',
  AGENCY: '#9CA3AF',
  OTHER: '#D1D5DB',
};

const SOURCE_LABEL: Record<string, string> = {
  LINKEDIN: 'LinkedIn',
  INDEED: 'Indeed',
  DIRECT: 'Direct',
  REED: 'Reed',
  REFERRAL: 'Referral',
  CV_LIBRARY: 'CV-Library',
  AGENCY: 'Agency',
  OTHER: 'Other',
};

export function SourceCards() {
  const { data, isLoading, isError } = useReportsSources();

  if (isLoading) {
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 12,
          alignItems: 'start',
        }}
      >
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse bg-gray-100 rounded-b-2xl"
            style={{ height: 120 }}
          />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 12,
          alignItems: 'start',
        }}
      >
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            style={{
              height: 120,
              background: '#fff',
              borderRadius: '0 0 14px 14px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: 12,
        alignItems: 'start',
      }}
    >
      {data.sources.map((s) => {
        const color = SOURCE_COLOR[s.source] ?? '#9CA3AF';
        const name = SOURCE_LABEL[s.source] ?? s.source;
        const isBest = s.best_interview_rate === true;

        return (
          <div
            key={s.source}
            style={{
              background: '#fff',
              borderRadius: '0 0 14px 14px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
              border: isBest ? `1px solid ${color}` : 'none',
              overflow: 'hidden',
            }}
          >
            <div style={{ height: 3, background: color }} />
            <div style={{ padding: '12px 16px 16px' }}>
              {isBest && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    background: '#ECFDF5',
                    color: '#059669',
                    fontSize: 9,
                    fontWeight: 700,
                    borderRadius: 999,
                    padding: '2px 8px',
                    marginBottom: 8,
                    letterSpacing: '0.03em',
                  }}
                >
                  BEST INTERVIEW RATE
                </div>
              )}
              <div style={{ fontSize: 11, fontWeight: 600, color: '#6B7280', marginBottom: 4 }}>
                {name}
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#111827', lineHeight: 1 }}>
                {s.applications}
              </div>
              <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>
                {s.application_pct}% of applications
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color, marginTop: 6 }}>
                {s.interview_rate_pct}% interview rate
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
