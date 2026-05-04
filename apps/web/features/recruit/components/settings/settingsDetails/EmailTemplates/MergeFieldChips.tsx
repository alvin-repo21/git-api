'use client';
import { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface MergeFieldChipsProps {
  fields: string[];
  onInsert: (field: string) => void;
  onAddCustom: (field: string) => void;
}

export default function MergeFieldChips({ fields, onInsert, onAddCustom }: MergeFieldChipsProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [customField, setCustomField] = useState('');
  const [flashField, setFlashField] = useState<string | null>(null);

  function handleInsert(field: string) {
    setFlashField(field);
    setTimeout(() => setFlashField(null), 300);
    onInsert(field);
  }

  function handleAddCustom() {
    const cleaned = customField
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_]/gi, '')
      .toLowerCase();
    if (!cleaned) return;
    onAddCustom(cleaned);
    handleInsert(cleaned);
    setCustomField('');
    setShowAdd(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <div>
          <p className="text-[12px] font-semibold text-gray-500">Available Merge Fields</p>
          <p className="text-[11px] text-gray-400">Click to insert at cursor position</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {fields.map((f) => {
          const isFlash = flashField === f;
          return (
            <button
              key={f}
              onClick={() => handleInsert(f)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all"
              style={{
                background: isFlash ? '#C7D2FE' : '#F9FAFB',
                border: `1px solid ${isFlash ? '#818CF8' : '#E5E7EB'}`,
                color: isFlash ? '#3730A3' : '#6B7280',
                transform: isFlash ? 'scale(1.05)' : 'scale(1)',
                transition: 'all 0.15s',
                fontFamily: 'monospace',
              }}
              onMouseEnter={(e) => {
                if (!isFlash) {
                  e.currentTarget.style.background = '#EEF2FF';
                  e.currentTarget.style.borderColor = '#C7D2FE';
                  e.currentTarget.style.color = '#4338CA';
                }
              }}
              onMouseLeave={(e) => {
                if (!isFlash) {
                  e.currentTarget.style.background = '#F9FAFB';
                  e.currentTarget.style.borderColor = '#E5E7EB';
                  e.currentTarget.style.color = '#6B7280';
                }
              }}
            >
              {`{{${f}}}`}
            </button>
          );
        })}

        {showAdd ? (
          <div className="flex items-center gap-1.5">
            <input
              autoFocus
              type="text"
              value={customField}
              onChange={(e) => setCustomField(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddCustom();
                if (e.key === 'Escape') {
                  setShowAdd(false);
                  setCustomField('');
                }
              }}
              placeholder="field_name"
              className="text-[11px] font-mono outline-none"
              style={{
                height: 28,
                width: 110,
                border: '1.5px solid #6366F1',
                borderRadius: 8,
                padding: '0 8px',
                background: 'white',
              }}
            />
            <button
              onClick={handleAddCustom}
              className="w-6 h-6 rounded-md flex items-center justify-center transition-all"
              style={{ background: '#6366F1', color: 'white' }}
            >
              <Plus size={11} />
            </button>
            <button
              onClick={() => {
                setShowAdd(false);
                setCustomField('');
              }}
              className="w-6 h-6 rounded-md flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-all"
            >
              <X size={11} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-gray-400 transition-all"
            style={{ border: '1px dashed #D1D5DB' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#6366F1';
              e.currentTarget.style.color = '#6366F1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#D1D5DB';
              e.currentTarget.style.color = '#9CA3AF';
            }}
          >
            <Plus size={10} /> Add Custom Field
          </button>
        )}
      </div>
    </div>
  );
}
