import { useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useCreateTag } from '../../../hooks/useCreateTag';
import { useAddCandidateTag } from '../../../hooks/useAddCandidateTag';
import { useRemoveCandidateTag } from '../../../hooks/useRemoveCandidateTag';
import { useUiStore } from '../../../stores/uiStore';
import type { CandidateTag } from '../../../api/applicants';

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
  const [adding, setAdding] = useState(false);
  const [input, setInput] = useState('');
  const pendingNames = useRef(new Set<string>());

  const { mutateAsync: createTag, isPending: isCreating } = useCreateTag();
  const { mutateAsync: addToCandidate, isPending: isAdding } = useAddCandidateTag(candidateId);
  const { mutateAsync: removeFromCandidate } = useRemoveCandidateTag(candidateId);
  const addToast = useUiStore((s) => s.addToast);
  const isPending = isCreating || isAdding;

  async function addTag() {
    const name = input.trim().toLowerCase().replace(/\s+/g, '-');
    setAdding(false);
    setInput('');
    if (!name || tags.some((t) => t.name === name) || pendingNames.current.has(name)) return;

    pendingNames.current.add(name);
    try {
      const { id } = await createTag({ name });
      await addToCandidate({ tagIds: [id] });
      onTagsChange([...tags, { id, name }]);
    } catch {
      addToast({ type: 'error', title: 'Failed to add tag' });
    } finally {
      pendingNames.current.delete(name);
    }
  }

  async function removeTag(tag: CandidateTag) {
    try {
      await removeFromCandidate(tag.id);
      onTagsChange(tags.filter((t) => t.id !== tag.id));
    } catch {
      // toast already shown by useRemoveCandidateTag onError
    }
  }

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {tags.map((t) => (
        <span
          key={t.id}
          className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
          style={{
            background: t.color ? `${t.color}18` : '#EEF2FF',
            color: t.color ?? '#3730A3',
          }}
        >
          #{t.name}
          <button
            onClick={() => void removeTag(t)}
            className="hover:opacity-60 transition-opacity"
          >
            <X size={9} />
          </button>
        </span>
      ))}
      {adding ? (
        <input
          autoFocus
          value={input}
          disabled={isPending}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void addTag();
            if (e.key === 'Escape') {
              setAdding(false);
              setInput('');
            }
          }}
          onBlur={() => { if (input.trim()) void addTag(); else { setAdding(false); setInput(''); } }}
          placeholder="tag-name"
          className="text-[11px] font-semibold px-2 py-0.5 rounded-full outline-none w-24 disabled:opacity-50"
          style={{
            border: '1.5px solid #818CF8',
            background: 'white',
            fontFamily: 'inherit',
            color: '#374151',
          }}
        />
      ) : (
        <button
          onClick={() => setAdding(true)}
          disabled={isPending}
          className="flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full hover:opacity-70 transition-opacity disabled:opacity-40"
          style={{ border: '1.5px dashed #D1D5DB', color: '#9CA3AF' }}
        >
          <Plus size={9} /> {isPending ? '…' : 'tag'}
        </button>
      )}
    </div>
  );
}
