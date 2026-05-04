'use client';

import { useState, useRef } from 'react';
import {
  Plus,
  Building2,
  Pencil,
  X,
  GripVertical,
  Trash2,
  Ban,
  RotateCcw,
  CircleCheck,
} from 'lucide-react';
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@payezy/ui';
import { useUiStore } from '@/features/recruit/stores/uiStore';

interface Department {
  id: string;
  name: string;
  headName: string;
  isActive: boolean;
}

const DUMMY_DEPARTMENTS: Department[] = [
  { id: '1', name: 'Engineering', headName: 'James Carter', isActive: true },
  { id: '2', name: 'Human Resources', headName: 'Priya Mehta', isActive: true },
  { id: '3', name: 'Marketing', headName: 'Sophie Williams', isActive: true },
  { id: '4', name: 'Finance', headName: 'David Okafor', isActive: true },
  { id: '5', name: 'Customer Success', headName: '', isActive: false },
];

const EMPTY_FORM = { name: '', headName: '', isActive: true };

export default function SettingsDepartments() {
  const addToast = useUiStore((s) => s.addToast);
  const [departments, setDepartments] = useState<Department[]>(DUMMY_DEPARTMENTS);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [toDelete, setToDelete] = useState<Department | null>(null);
  const [toDeactivate, setToDeactivate] = useState<Department | null>(null);
  const [toRevert, setToRevert] = useState<Department | null>(null);
  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'all'>('active');
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const dragId = useRef<string | null>(null);

  function handleDragStart(e: React.DragEvent, id: string) {
    dragId.current = id;
    e.dataTransfer.effectAllowed = 'move';
    (e.currentTarget as HTMLElement).style.opacity = '0.45';
  }

  function handleDragEnd(e: React.DragEvent) {
    dragId.current = null;
    setDragOverId(null);
    (e.currentTarget as HTMLElement).style.opacity = '1';
  }

  function handleDragOver(e: React.DragEvent, id: string) {
    e.preventDefault();
    if (dragId.current && dragId.current !== id) setDragOverId(id);
  }

  function handleDrop(e: React.DragEvent, targetId: string) {
    e.preventDefault();
    setDragOverId(null);
    const fromId = dragId.current;
    dragId.current = null;
    if (!fromId || fromId === targetId) return;
    setDepartments((prev) => {
      const from = prev.findIndex((d) => d.id === fromId);
      const to = prev.findIndex((d) => d.id === targetId);
      if (from === -1 || to === -1) return prev;
      const next = [...prev];
      const moved = next.splice(from, 1)[0];
      if (!moved) return prev;
      next.splice(to, 0, moved);
      return next;
    });
    addToast({ type: 'success', title: 'Order updated' });
  }

  function startEdit(dept: Department) {
    setEditingId(dept.id);
    setEditForm({ name: dept.name, headName: dept.headName, isActive: dept.isActive });
    setShowAdd(false);
  }

  function handleSave() {
    if (!editingId) return;
    setDepartments((prev) => prev.map((d) => (d.id === editingId ? { ...d, ...editForm } : d)));
    addToast({ type: 'success', title: 'Department updated' });
    setEditingId(null);
  }

  function handleAdd() {
    if (!addForm.name.trim()) return;
    setDepartments((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: addForm.name.trim(),
        headName: addForm.headName,
        isActive: true,
      },
    ]);
    addToast({ type: 'success', title: 'Department added' });
    setShowAdd(false);
    setAddForm(EMPTY_FORM);
  }

  function handleDelete() {
    if (!toDelete) return;
    setDepartments((prev) => prev.filter((d) => d.id !== toDelete.id));
    addToast({ type: 'success', title: 'Department removed' });
    setToDelete(null);
  }

  function confirmSetInactive() {
    if (!toDeactivate) return;
    setDepartments((prev) =>
      prev.map((d) => (d.id === toDeactivate.id ? { ...d, isActive: false } : d)),
    );
    addToast({ type: 'success', title: 'Department set to inactive' });
    setToDeactivate(null);
  }

  function confirmRevert() {
    if (!toRevert) return;
    setDepartments((prev) =>
      prev.map((d) => (d.id === toRevert.id ? { ...d, isActive: true } : d)),
    );
    addToast({ type: 'success', title: 'Department restored to active' });
    setToRevert(null);
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-linear-to-br from-indigo-50 to-indigo-100 text-indigo-600">
            <Building2 size="20" />
          </div>
          <div>
            <h2 className="text-[20px] font-semibold text-slate-800">Departments</h2>
            <p className="text-[13px] text-slate-500 mt-0.5">
              Manage your company departments. Used in job posting forms and filter dropdowns.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
          >
            <SelectTrigger className="h-9 w-32 text-[13px] rounded-full border border-gray-300">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="primary"
            type="button"
            onClick={() => {
              setShowAdd(true);
              setEditingId(null);
            }}
            className="flex items-center gap-2 px-3 rounded-full text-[12px] font-bold h-9"
          >
            <Plus size={14} />
            Add Department
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {departments
          .filter((dept) =>
            statusFilter === 'all'
              ? true
              : statusFilter === 'active'
                ? dept.isActive
                : !dept.isActive,
          )
          .map((dept) => (
            <div
              key={dept.id}
              draggable={editingId !== dept.id}
              onDragStart={(e) => handleDragStart(e, dept.id)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => handleDragOver(e, dept.id)}
              onDrop={(e) => handleDrop(e, dept.id)}
              className={`rounded-2xl border bg-white overflow-hidden transition-colors duration-150 ${
                editingId === dept.id
                  ? 'border-indigo-500'
                  : dragOverId === dept.id
                    ? 'border-indigo-400 border-dashed bg-indigo-50/40'
                    : 'border-gray-200 hover:border-indigo-300'
              }`}
            >
              {editingId === dept.id ? (
                <div className="">
                  <div className="flex items-center gap-4 px-5 py-4">
                    <GripVertical size={14} className="text-gray-300 shrink-0 cursor-grab" />
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)' }}
                    >
                      <Building2 size={16} style={{ color: '#4F46E5' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-bold text-gray-900">{dept.name}</span>
                      </div>
                      {dept.headName && (
                        <p className="text-[12px] text-gray-500 mt-0.5">Head: {dept.headName}</p>
                      )}
                    </div>
                    {dept.isActive ? (
                      <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-green-50 text-green-800">
                        Active
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-gray-100 text-gray-500">
                        Inactive
                      </span>
                    )}
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        onClick={() => setEditingId(null)}
                        className="h-8 rounded-lg flex items-center justify-center hover:bg-indigo-100 hover:text-indigo-600 transition-all text-[12px] font-semibold px-3 py-1.5 text-indigo-500 bg-indigo-50"
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                  <div className="px-4 pb-4 pt-1">
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div>
                        <label className="block text-[12px] font-semibold text-gray-600 mb-1">
                          Department Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={editForm.name}
                          onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                          placeholder="e.g. Engineering"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-gray-600 mb-1">
                          Department Head
                        </label>
                        <Input
                          value={editForm.headName}
                          onChange={(e) => setEditForm((f) => ({ ...f, headName: e.target.value }))}
                          placeholder="Optional"
                        />
                      </div>
                    </div>
                    <div className="mb-3">
                      <button
                        type="button"
                        onClick={() => setEditForm((f) => ({ ...f, isActive: !f.isActive }))}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <div
                          className="w-5 h-5 rounded flex items-center justify-center transition-all shrink-0"
                          style={{
                            background: editForm.isActive ? '#6366F1' : 'white',
                            border: `2px solid ${editForm.isActive ? '#6366F1' : '#D1D5DB'}`,
                          }}
                        >
                          {editForm.isActive && (
                            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                              <path
                                d="M1 4L4 7L9 1"
                                stroke="white"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </div>
                        <span className="text-[13px] font-medium text-gray-700">Active</span>
                      </button>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setEditingId(null)}
                        className="px-4 py-1.5 rounded-full text-[12px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all h-8"
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        onClick={handleSave}
                        disabled={!editForm.name.trim()}
                        className="px-4 py-1.5 rounded-full text-[12px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-50 h-8"
                        style={{ background: 'linear-gradient(135deg, #4F46E5, #6366F1)' }}
                      >
                        Save Changes
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4 px-5 py-4">
                  <GripVertical size={14} className="text-gray-300 shrink-0 cursor-grab" />
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)' }}
                  >
                    <Building2 size={16} style={{ color: '#4F46E5' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-bold text-gray-900">{dept.name}</span>
                    </div>
                    {dept.headName && (
                      <p className="text-[12px] text-gray-500 mt-0.5">Head: {dept.headName}</p>
                    )}
                  </div>
                  {dept.isActive ? (
                    <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-green-50 text-green-800">
                      Active
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-gray-100 text-gray-500">
                      Inactive
                    </span>
                  )}
                  <div className="flex items-center gap-1 shrink-0">
                    {dept.isActive ? (
                      <>
                        <Button
                          variant="ghost"
                          onClick={() => startEdit(dept)}
                          className="h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-all text-[12px] font-semibold text-gray-400 px-3 py-1.5"
                          title="Edit"
                        >
                          <Pencil size={12} className="text-gray-400" /> Edit
                        </Button>
                        <Button
                          variant="ghost"
                          type="button"
                          onClick={() => setToDeactivate(dept)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-amber-50 transition-all p-0"
                          title="Set inactive"
                        >
                          <Ban size={14} className="text-amber-500" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="ghost"
                          onClick={() => setToRevert(dept)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-emerald-50 transition-all p-0"
                          title="Restore to active"
                        >
                          <RotateCcw size={14} className="text-emerald-500" />
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => setToDelete(dept)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-50 transition-all p-0"
                          title="Delete"
                        >
                          <Trash2 size={14} className="text-red-400" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
      </div>

      {showAdd && (
        <div
          className="rounded-xl border p-4 mt-2.5"
          style={{
            background: '#F8FAFC',
            borderColor: '#E2E8F0',
            animation: 'pipelineSlideIn 0.3s ease both',
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: '#EEF2FF' }}
            >
              <Building2 size={13} style={{ color: '#4F46E5' }} />
            </div>
            <span className="text-[13px] font-bold text-gray-700">New Department</span>
            <Button
              variant="ghost"
              onClick={() => setShowAdd(false)}
              className="ml-auto w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-200 transition-all p-0"
            >
              <X size={13} />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-[12px] font-semibold text-gray-600 mb-1">
                Department Name <span className="text-red-500">*</span>
              </label>
              <Input
                value={addForm.name}
                onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Customer Success"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-gray-600 mb-1">
                Department Head
              </label>
              <Input
                value={addForm.headName}
                onChange={(e) => setAddForm((f) => ({ ...f, headName: e.target.value }))}
                placeholder="Optional"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowAdd(false)}
              className="px-4 py-1.5 rounded-full text-[12px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all h-8"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAdd}
              disabled={!addForm.name.trim()}
              className="px-4 py-1.5 rounded-full text-[12px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-50 h-8"
            >
              Add Department
            </Button>
          </div>
        </div>
      )}

      <p className="text-[12px] font-semibold text-gray-400 mt-3 px-1">
        {departments.length} department{departments.length === 1 ? '' : 's'}
      </p>

      {toDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={() => setToDelete(null)}
        >
          <div
            className="bg-white p-6 text-center w-138 max-w-full"
            style={{ borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center mb-4">
              <Trash2 size={70} className="text-red-400" />
            </div>
            <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
              {toDelete.name}
            </h2>
            <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
              This department will be removed from the dropdown options. Existing job postings
              assigned to this department will not be affected.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setToDelete(null)}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white hover:opacity-90"
                style={{ background: '#EF4444' }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {toDeactivate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={() => setToDeactivate(null)}
        >
          <div
            className="bg-white p-6 text-center w-138 max-w-full"
            style={{ borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center mb-4">
              <Ban size={70} className="text-amber-400" />
            </div>
            <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
              {toDeactivate.name}
            </h2>
            <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
              This department will be marked as inactive and hidden from job posting options. You
              can restore it at any time.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setToDeactivate(null)}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold"
              >
                Cancel
              </Button>
              <Button
                variant="ghost"
                onClick={confirmSetInactive}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white hover:opacity-90"
                style={{ background: '#F59E0B' }}
              >
                Set Inactive
              </Button>
            </div>
          </div>
        </div>
      )}

      {toRevert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={() => setToRevert(null)}
        >
          <div
            className="bg-white p-6 text-center w-138 max-w-full"
            style={{ borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center mb-4">
              <CircleCheck size={70} className="text-emerald-500" />
            </div>
            <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
              {toRevert.name}
            </h2>
            <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
              This department will be marked as active and available again in job posting options.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setToRevert(null)}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold"
              >
                Cancel
              </Button>
              <Button
                variant="ghost"
                onClick={confirmRevert}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white hover:opacity-90"
                style={{ background: '#10B981' }}
              >
                Restore
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
