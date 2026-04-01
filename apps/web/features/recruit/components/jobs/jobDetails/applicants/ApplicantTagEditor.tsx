'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface Props {
  applicantId: string;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
}

export default function ApplicantTagEditor({
  applicantId: _applicantId,
  tags,
  onTagsChange,
}: Props) {
  const [adding, setAdding] = useState(false);
  const [input, setInput] = useState('');

  function addTag() {
    const tag = input.trim().toLowerCase().replace(/\s+/g, '-');
    if (!tag || tags.includes(tag)) {
      setAdding(false);
      setInput('');
      return;
    }
    onTagsChange([...tags, tag]);
    setAdding(false);
    setInput('');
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
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') addTag();
            if (e.key === 'Escape') {
              setAdding(false);
              setInput('');
            }
          }}
          onBlur={addTag}
          placeholder="tag-name"
          className="text-[11px] font-semibold px-2 py-0.5 rounded-full outline-none w-24"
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
          className="flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full hover:opacity-70 transition-opacity"
          style={{ border: '1.5px dashed #D1D5DB', color: '#9CA3AF' }}
        >
          <Plus size={9} /> tag
        </button>
      )}
    </div>
  );
}
