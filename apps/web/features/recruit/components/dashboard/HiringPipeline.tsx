'use client';
import { RefreshCw, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@payezy/ui';
import type { DashboardPipelineStage } from '@payezy/contracts';

function toDisplayKey(stage: string): string {
  if (stage === 'APPLIED') return 'new';
  if (stage === 'SCREENING') return 'screening';
  if (stage === 'OFFER') return 'offer';
  if (stage === 'HIRED') return 'hired';
  // PE-310 universal pipeline: middle stages all roll up into the "interview" card.
  // SENT_TO_CLIENT, INTERVIEW, REFERENCE_CHECK, TRAINING, DBS, STAGE_2_COMPLIANCE,
  // CLIENT_INTERVIEW → interview. Legacy ASSESSMENT/PANEL_INTERVIEW/STAKEHOLDER_REVIEW
  // (no longer in the default pipeline) also fall through here for `legacy_stage_code`.
  return 'interview';
}

const STAGES = [
  { key: 'new',       backendStage: 'APPLIED',   label: 'New',       gradient: 'linear-gradient(90deg, #6366F1, #A78BFA)', bg: 'rgba(99,102,241,0.08)'  },
  { key: 'screening', backendStage: 'SCREENING',  label: 'Screening', gradient: 'linear-gradient(90deg, #3B82F6, #60A5FA)', bg: 'rgba(59,130,246,0.08)'  },
  { key: 'interview', backendStage: null,          label: 'Interview', gradient: 'linear-gradient(90deg, #F59E0B, #FBBF24)', bg: 'rgba(245,158,11,0.08)'  },
  { key: 'offer',     backendStage: 'OFFER',       label: 'Offer',     gradient: 'linear-gradient(90deg, #22C55E, #4ADE80)', bg: 'rgba(34,197,94,0.08)'   },
  { key: 'hired',     backendStage: 'HIRED',       label: 'Hired',     gradient: 'linear-gradient(90deg, #10B981, #34D399)', bg: 'rgba(16,185,129,0.08)'  },
];

export default function HiringPipeline({
  pipeline = [],
  loading,
}: {
  pipeline?: DashboardPipelineStage[];
  loading: boolean;
}) {
  const router = useRouter();
  const { stageCounts, stagePcts } = pipeline.reduce(
    (acc, p) => {
      const key = toDisplayKey(p.stage);
      acc.stageCounts[key] = (acc.stageCounts[key] ?? 0) + p.count;
      acc.stagePcts[key] = (acc.stagePcts[key] ?? 0) + p.pct;
      return acc;
    },
    { stageCounts: {} as Record<string, number>, stagePcts: {} as Record<string, number> },
  );

  return (
    <div
      className="rounded-modal overflow-hidden"
      style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
    >
      <div
        className="flex items-center gap-3 px-6 py-5"
        style={{ borderBottom: '1px solid #F1F5F9' }}
      >
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#EEF2FF,#E0E7FF)' }}
        >
          <RefreshCw size={15} style={{ color: '#6366F1' }} />
        </div>
        <span className="text-[15px] font-bold text-gray-800 flex-1">Hiring Pipeline</span>
        <Button
          variant="outline"
          onClick={() => router.push('/recruit/applicants')}
          className="text-[12px] font-semibold transition-colors h-8 rounded-full"
        >
          View Detail
        </Button>
      </div>

      {loading ? (
        <div className="p-6 flex gap-4 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex-1">
              <div className="h-8 bg-gray-200 rounded mb-2" />
              <div className="h-2 bg-gray-200 rounded mb-1" />
              <div className="h-3 w-16 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="p-6">
          <div className="flex items-stretch gap-0">
            {STAGES.map((stage, i) => {
              const count = stageCounts[stage.key] ?? 0;
              const pct = Math.round(stagePcts[stage.key] ?? 0);
              return (
                <div key={stage.key} className="flex items-center flex-1">
                  <button
                    onClick={() => router.push(stage.backendStage ? `/recruit/applicants?stage=${stage.backendStage}` : '/recruit/applicants')}
                    className="flex-1 rounded-2xl p-4 transition-all duration-300 text-center hover:scale-105 hover:shadow-lg"
                    style={{ background: stage.bg }}
                  >
                    <div
                      className="text-[32px] font-black leading-none mb-1"
                      style={{
                        background: stage.gradient,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        letterSpacing: '-1px',
                      }}
                    >
                      {count}
                    </div>
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">
                      {stage.label}
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ background: 'rgba(0,0,0,0.06)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.max(pct, 4)}%`, background: stage.gradient }}
                      />
                    </div>
                    <div className="text-[11px] font-semibold text-gray-400 mt-1">{pct}%</div>
                  </button>
                  {i < STAGES.length - 1 && (
                    <div className="flex items-center justify-center w-6 shrink-0">
                      <ChevronRight size={14} className="text-gray-300" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
