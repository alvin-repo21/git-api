'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useCreateTag } from '../../../hooks/useCreateTag';
import { useAddCandidateTag } from '../../../hooks/useAddCandidateTag';
import { useRemoveCandidateTag } from '../../../hooks/useRemoveCandidateTag';
import { useDeleteTag } from '../../../hooks/useDeleteTag';
import { useTags } from '../../../hooks/useTags';
import { useAuthStore } from '../../../stores/authStore';
import { useUiStore } from '../../../stores/uiStore';
import { fetchApplicants } from '../../../api/applicants';
import type { CandidateTag, TagResponse } from '../../../api/applicants';

interface ApplicantTagEditorProps {
  candidateId: string;
  tags: CandidateTag[];
  onTagsChange: (tags: CandidateTag[]) => void;
}

export default function ApplicantTagEditor({
  candidateId,
  tags,
  onTagsChange,
}: ApplicantTagEditorProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const pendingKeys = useRef(new Set<string>());
  const containerRef = useRef<HTMLDivElement>(null);

  const tenantId = useAuthStore((s) => s.activeTenantId) ?? '';
  const { data: globalTags = [] } = useTags();
  const { mutateAsync: createTag, isPending: isCreating } = useCreateTag();
  const { mutateAsync: addToCandidate, isPending: isAdding } = useAddCandidateTag(candidateId);
  const { mutateAsync: removeFromCandidate } = useRemoveCandidateTag(candidateId);
  const { mutateAsync: hardDeleteTag } = useDeleteTag();
  const addToast = useUiStore((s) => s.addToast);
  const isPending = isCreating || isAdding;
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onMouseDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setInput('');
      }
    }
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [open]);

  const appliedIds = new Set(tags.map((t) => t.id));
  const trimmed = input.trim().toLowerCase();
  const filtered = globalTags.filter(
    (gt) => gt.isActive && !appliedIds.has(gt.id) && gt.name.toLowerCase().includes(trimmed),
  );
  const exactMatch = globalTags.some((gt) => gt.name.toLowerCase() === trimmed);
  const canCreate = trimmed.length > 0 && !exactMatch;

  function close() {
    setOpen(false);
    setInput('');
  }

  async function selectExisting(tag: TagResponse) {
    if (pendingKeys.current.has(tag.id)) return;
    close();
    pendingKeys.current.add(tag.id);
    try {
      await addToCandidate({ tagIds: [tag.id] });
      onTagsChange([...tags, { id: tag.id, name: tag.name, color: tag.color }]);
    } catch {
      addToast({ type: 'error', title: 'Failed to add tag' });
    } finally {
      pendingKeys.current.delete(tag.id);
    }
  }

  async function createAndAdd() {
    const name = trimmed.replace(/\s+/g, '-');
    if (!name || pendingKeys.current.has(name)) return;
    close();
    pendingKeys.current.add(name);
    try {
      const created = await createTag({ name });
      await addToCandidate({ tagIds: [created.id] });
      onTagsChange([...tags, { id: created.id, name: created.name, color: created.color }]);
    } catch {
      addToast({ type: 'error', title: 'Failed to create tag' });
    } finally {
      pendingKeys.current.delete(name);
    }
  }

  async function removeTag(tag: CandidateTag) {
    if (removingId) return;
    setRemovingId(tag.id);
    try {
      const usage = await fetchApplicants(tenantId, { tagIds: [tag.id], limit: 2 });
      if ((usage.meta?.total ?? usage.data.length) > 1) {
        // Tag is shared — unlink from this candidate only
        await removeFromCandidate(tag.id);
      } else {
        // Tag belongs only to this candidate (or is orphaned) — hard delete globally
        await hardDeleteTag(tag.id);
      }
      onTagsChange(tags.filter((t) => t.id !== tag.id));
    } catch {
      addToast({ type: 'error', title: 'Failed to remove tag' });
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div ref={containerRef} className="relative flex items-center gap-1.5 flex-wrap">
      {tags.map((t) => (
        <span
          key={t.id}
          className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
          style={{
            background: t.color ? `${t.color}18` : '#EEF2FF',
            color: t.color ?? '#3730A3',
            opacity: removingId === t.id ? 0.5 : 1,
          }}
        >
          #{t.name}
          <button
            onClick={() => void removeTag(t)}
            disabled={removingId !== null}
            className="hover:opacity-60 transition-opacity disabled:cursor-not-allowed"
            aria-label={removingId === t.id ? 'Removing…' : `Remove tag ${t.name}`}
          >
            {removingId === t.id ? (
              <span className="text-[9px] leading-none">…</span>
            ) : (
              <X size={9} />
            )}
          </button>
        </span>
      ))}

      <button
        onClick={() => setOpen((v) => !v)}
        disabled={isPending}
        className="flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full hover:opacity-70 transition-opacity disabled:opacity-40"
        style={{ border: '1.5px dashed #D1D5DB', color: '#9CA3AF' }}
      >
        <Plus size={9} /> {isPending ? '…' : 'tag'}
      </button>

      {open && (
        <div className="absolute top-full left-0 z-50 mt-1 w-52 rounded-xl bg-white shadow-lg border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-1.5 px-2.5 py-2 border-b border-slate-100">
            <Search size={11} className="text-slate-400 shrink-0" />
            <input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canCreate) void createAndAdd();
                if (e.key === 'Escape') close();
              }}
              placeholder="Search or create..."
              className="text-[12px] font-medium text-slate-700 outline-none w-full bg-transparent placeholder-slate-400"
            />
          </div>

          <div className="max-h-44 overflow-y-auto py-1">
            {filtered.map((gt) => (
              <button
                key={gt.id}
                onClick={() => void selectExisting(gt)}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-50 transition-colors flex items-center"
              >
                <span
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    background: gt.color ? `${gt.color}18` : '#EEF2FF',
                    color: gt.color ?? '#3730A3',
                  }}
                >
                  #{gt.name}
                </span>
              </button>
            ))}

            {canCreate && (
              <button
                onClick={() => void createAndAdd()}
                className="w-full text-left px-3 py-1.5 text-[12px] font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
              >
                Create &ldquo;#{trimmed}&rdquo;
              </button>
            )}

            {filtered.length === 0 && !canCreate && (
              <p className="px-3 py-2.5 text-[11px] text-slate-400">
                {globalTags.length > 0 && appliedIds.size === globalTags.filter((g) => g.isActive).length
                  ? 'All tags already applied'
                  : 'No tags found'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
