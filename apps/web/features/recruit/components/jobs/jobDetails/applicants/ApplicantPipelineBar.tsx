interface Stage {
  id: string;
  name: string;
  color?: string;
}

interface ApplicantPipelineBarProps {
  stages: Stage[];
  counts: Record<string, number>;
  activeStage: string;
  onSelect: (stage: string) => void;
}

export default function ApplicantPipelineBar({
  stages,
  counts,
  activeStage,
  onSelect,
}: ApplicantPipelineBarProps) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const allStages = [{ id: 'all', name: 'All', color: '#1D4ED8' }, ...stages];

  return (
    <div
      className="flex items-center gap-0 shrink-0"
      style={{ borderBottom: '1.5px solid #F1F5F9' }}
    >
      {allStages.map((s) => {
        const count = s.id === 'all' ? total : counts[s.id] || 0; // use s.id, not s.name
        const active = activeStage === s.id; // compare against s.id
        const color = s.color || '#4F46E5';
        return (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)} // pass s.id to onSelect
            className="flex items-center gap-2 px-4 py-3 text-[13px] font-semibold whitespace-nowrap transition-all shrink-0 relative"
            style={{
              color: active ? color : '#9CA3AF',
              borderBottom: active ? `3px solid ${color}` : '3px solid transparent',
              marginBottom: -1.5,
            }}
          >
            {s.name}
            <span
              className="text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-5 text-center"
              style={{
                background: active ? `${color}18` : '#F3F4F6',
                color: active ? color : '#9CA3AF',
              }}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
