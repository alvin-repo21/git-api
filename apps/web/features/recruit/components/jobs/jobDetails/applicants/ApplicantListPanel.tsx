'use client';

import { useState } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import ApplicantListRow from './ApplicantListRow';

interface Props {
  applicants: any[];
  tagsByApplicant: Record<string, string[]>;
  selectedId: string | null;
  checkedIds: string[];
  onSelect: (id: string) => void;
  onCheck: (id: string) => void;
  stages: { id: string; name: string; color: string }[];
  onMoveStage: (ids: string[], stage: string) => void;
}

export default function ApplicantListPanel({
  applicants,
  tagsByApplicant,
  selectedId,
  checkedIds,
  onSelect,
  onCheck,
  stages,
  onMoveStage,
}: Props) {
  const [search, setSearch] = useState('');
  const [stageOpen, setStageOpen] = useState(false);

  const filtered = applicants.filter((a) => {
    const name = `${a.first_name || ''} ${a.last_name || ''}`.toLowerCase();
    return !search || name.includes(search.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full" style={{ borderRight: '1.5px solid #F1F5F9' }}>
      {/* Search */}
      <div className="shrink-0 px-3 py-2.5" style={{ borderBottom: '1px solid #F9FAFB' }}>
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidates..."
            className="w-full pl-7 pr-3 text-[12px] font-medium rounded-[8px] outline-none"
            style={{
              height: 30,
              border: '1.5px solid #E5E7EB',
              background: '#FAFAFA',
              fontFamily: 'inherit',
              color: '#374151',
            }}
          />
        </div>
      </div>

      {/* Bulk action bar */}
      {checkedIds.length > 0 && (
        <div
          className="shrink-0 flex items-center gap-2 px-3 py-2"
          style={{ background: '#EFF6FF', borderBottom: '1px solid #BFDBFE' }}
        >
          <span className="text-[11px] font-bold text-blue-700">{checkedIds.length} selected</span>
          <div className="flex-1" />
          <div className="relative">
            <button
              onClick={() => setStageOpen((v) => !v)}
              className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg transition-colors"
              style={{ background: '#1D4ED8', color: 'white' }}
            >
              Move Stage <ChevronDown size={10} />
            </button>
            {stageOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setStageOpen(false)} />
                <div
                  className="absolute right-0 top-8 z-20 w-44 rounded-xl shadow-lg py-1"
                  style={{ background: 'white', border: '1px solid #F1F5F9' }}
                >
                  {/* Use stages prop — ids now match the pipeline */}
                  {stages.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setStageOpen(false);
                        onMoveStage(checkedIds, s.id);
                      }}
                      className="w-full text-left px-3 py-2 text-[12px] font-semibold hover:bg-gray-50 transition-colors"
                      style={{ color: s.color || '#374151' }}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-[12px] text-gray-400">No candidates found</div>
          </div>
        ) : (
          filtered.map((a) => (
            <ApplicantListRow
              key={a.id}
              applicant={a}
              tags={tagsByApplicant[a.id] || []}
              selected={selectedId === a.id}
              checked={checkedIds.includes(a.id)}
              onSelect={onSelect}
              onCheck={onCheck}
            />
          ))
        )}
      </div>
    </div>
  );
}
