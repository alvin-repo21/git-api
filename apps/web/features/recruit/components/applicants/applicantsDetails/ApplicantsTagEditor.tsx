import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useCreateTag } from '../../../hooks/useCreateTag';
import { useAddCandidateTag } from '../../../hooks/useAddCandidateTag';

interface ApplicantTagEditorProps {
  candidateId: string;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
}

export default function ApplicantTagEditor({
  candidateId,
  tags,
  onTagsChange,
}: ApplicantTagEditorProps) {
  const [adding, setAdding] = useState(false);
  const [input, setInput] = useState('');
  const { mutateAsync: createTag, isPending: isCreating } = useCreateTag();
  const { mutateAsync: addToCandidate, isPending: isAdding } = useAddCandidateTag(candidateId);
  const isPending = isCreating || isAdding;

  async function addTag() {
    const tag = input.trim().toLowerCase().replace(/\s+/g, '-');
    setAdding(false);
    setInput('');
    if (!tag || tags.includes(tag)) return;
    try {
      const { id: tagId } = await createTag({ name: tag });
      await addToCandidate({ tagIds: [tagId] });
    } catch {
      // API errors don't block local state update
    }
    onTagsChange([...tags, tag]);
  }

  function removeTag(tag: string) {
    onTagsChange(tags.filter((t) => t !== tag));
  }

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {tags.map((t) => (
        <span
          key={t}
          className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
          style={{ background: '#EEF2FF', color: '#3730A3' }}
        >
          #{t}
          <button onClick={() => removeTag(t)} className="hover:opacity-60 transition-opacity">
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
          onBlur={() => void addTag()}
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
