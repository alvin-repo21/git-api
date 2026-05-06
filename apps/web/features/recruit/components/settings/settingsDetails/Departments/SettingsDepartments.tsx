'use client';

import { useState } from 'react';
import { Plus, Building2, Pencil, Trash2, Ban, RotateCcw, X } from 'lucide-react';
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@payezy/ui';
import { useUiStore } from '@/features/recruit/stores/uiStore';
import { useSettingsDepartments } from '@/features/recruit/hooks/useSettingsDepartments';
import { useCreateDepartment } from '@/features/recruit/hooks/useCreateDepartment';
import { useUpdateDepartment } from '@/features/recruit/hooks/useUpdateDepartment';
import { useDeactivateDepartment } from '@/features/recruit/hooks/useDeactivateDepartment';
import { useActivateDepartment } from '@/features/recruit/hooks/useActivateDepartment';
import { useDeleteDepartment } from '@/features/recruit/hooks/useDeleteDepartment';
import type { Department } from '@/features/recruit/api/settings/departments';
import { DepartmentForm, EMPTY_FORM, type DepartmentFormData } from './DepartmentForm';
import {
  DeleteDepartmentModal,
  DeactivateDepartmentModal,
  RevertDepartmentModal,
} from './DepartmentModals';
import Pagination from './Pagination';

export default function SettingsDepartments() {
  const addToast = useUiStore((s) => s.addToast);

  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive'>('active');
  const [page, setPage] = useState(1);

  const { data: departmentsData, isLoading } = useSettingsDepartments(statusFilter, page);
  const departments: Department[] = departmentsData?.data ?? [];
  const totalPages = Math.max(1, departmentsData?.meta.totalPages ?? 1);
  const total = departmentsData?.meta.total ?? 0;
  const limit = departmentsData?.meta.limit ?? 10;
  const rangeStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const rangeEnd = Math.min(page * limit, total);

  const createDepartment = useCreateDepartment();
  const updateDepartment = useUpdateDepartment();
  const deactivateDepartment = useDeactivateDepartment();
  const activateDepartment = useActivateDepartment();
  const deleteDepartment = useDeleteDepartment();

  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<DepartmentFormData>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<DepartmentFormData>(EMPTY_FORM);
  const [toDelete, setToDelete] = useState<Department | null>(null);
  const [toDeactivate, setToDeactivate] = useState<Department | null>(null);
  const [toRevert, setToRevert] = useState<Department | null>(null);

  function startEdit(dept: Department) {
    setEditingId(dept.id);
    setEditForm({ name: dept.name, headName: dept.headName ?? '', isActive: dept.isActive });
    setShowAdd(false);
  }

  function closeEdit() {
    setEditingId(null);
  }

  function handleSave() {
    if (!editingId) return;
    const trimmed = editForm.name.trim();
    if (!trimmed) return;
    updateDepartment.mutate(
      { id: editingId, payload: { name: trimmed, headName: editForm.headName || null } },
      {
        onSuccess: () => {
          addToast({ type: 'success', title: 'Department updated' });
          closeEdit();
        },
        onError: (err) => {
          const isDupe = (err as { statusCode?: number }).statusCode === 409;
          addToast({
            type: 'error',
            title: isDupe
              ? 'A department with this name already exists'
              : 'Failed to update department',
          });
        },
      },
    );
  }

  function handleAdd() {
    const trimmed = addForm.name.trim();
    if (!trimmed) return;
    createDepartment.mutate(
      { name: trimmed, headName: addForm.headName || null },
      {
        onSuccess: () => {
          addToast({ type: 'success', title: 'Department added' });
          setShowAdd(false);
          setAddForm(EMPTY_FORM);
          setPage(1);
        },
        onError: (err) => {
          const isDupe = (err as { statusCode?: number }).statusCode === 409;
          addToast({
            type: 'error',
            title: isDupe
              ? 'A department with this name already exists'
              : 'Failed to add department',
          });
        },
      },
    );
  }

  function handleDelete() {
    if (!toDelete) return;
    deleteDepartment.mutate(toDelete.id, {
      onSuccess: () => {
        addToast({ type: 'success', title: 'Department removed' });
        setToDelete(null);
      },
      onError: () => addToast({ type: 'error', title: 'Failed to delete department' }),
    });
  }

  function confirmSetInactive() {
    if (!toDeactivate) return;
    deactivateDepartment.mutate(toDeactivate.id, {
      onSuccess: () => {
        addToast({ type: 'success', title: 'Department set to inactive' });
        setToDeactivate(null);
        setStatusFilter('inactive');
        setPage(1);
      },
      onError: (err) => {
        const isInUse = (err as { statusCode?: number }).statusCode === 409;
        addToast({
          type: 'error',
          title: isInUse
            ? 'This department is used by active jobs or candidates'
            : 'Failed to update department',
        });
      },
    });
  }

  function confirmRevert() {
    if (!toRevert) return;
    activateDepartment.mutate(toRevert.id, {
      onSuccess: () => {
        addToast({ type: 'success', title: 'Department restored to active' });
        setToRevert(null);
        setStatusFilter('active');
        setPage(1);
      },
      onError: () => addToast({ type: 'error', title: 'Failed to update department' }),
    });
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
              Manage your company departments. These appear in job posting forms and filter
              dropdowns.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v as typeof statusFilter);
              setPage(1);
            }}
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

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-gray-100 bg-white px-5 py-4 h-topbar animate-shimmer"
            />
          ))}
        </div>
      )}

      {showAdd && (
        <div
          className="rounded-xl border p-4 mb-2.5"
          style={{
            background: '#F8FAFC',
            borderColor: '#E2E8F0',
            animation: 'pipelineSlideIn 0.3s ease both',
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: '#EEF2FF' }}
            >
              <Building2 size={16} style={{ color: '#4F46E5' }} />
            </div>
            <span className="text-[14px] font-bold text-gray-900">New Department</span>
            <Button
              variant="ghost"
              onClick={() => {
                setShowAdd(false);
                setAddForm(EMPTY_FORM);
              }}
              className="ml-auto w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-200 transition-all p-0"
            >
              <X size={13} />
            </Button>
          </div>
          <DepartmentForm
            form={addForm}
            onChange={(updates) => setAddForm((f) => ({ ...f, ...updates }))}
            onSubmit={handleAdd}
            onCancel={() => {
              setShowAdd(false);
              setAddForm(EMPTY_FORM);
            }}
            saving={createDepartment.isPending}
            submitLabel="Add Department"
          />
        </div>
      )}

      <div className="space-y-2">
        {!isLoading &&
          departments.map((dept) => (
            <div
              key={dept.id}
              className={`rounded-2xl border bg-white overflow-hidden transition-colors duration-150 ${
                editingId === dept.id
                  ? 'border-indigo-500'
                  : 'border-gray-200 hover:border-indigo-300'
              }`}
            >
              {editingId === dept.id ? (
                <>
                  <div className="flex items-center gap-4 px-5 py-4">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)' }}
                    >
                      <Building2 size={16} style={{ color: '#4F46E5' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[14px] font-bold text-gray-900">{dept.name}</span>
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
                        onClick={closeEdit}
                        className="h-8 rounded-lg flex items-center justify-center gap-1.5 hover:bg-indigo-100 hover:text-indigo-600 transition-all text-[12px] font-semibold px-3 py-1.5 text-indigo-500 bg-indigo-50"
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                  <div className="px-4 pb-4 pt-1">
                    <DepartmentForm
                      form={editForm}
                      onChange={(updates) => setEditForm((f) => ({ ...f, ...updates }))}
                      onSubmit={handleSave}
                      onCancel={closeEdit}
                      saving={updateDepartment.isPending}
                      submitLabel="Update"
                      showActiveToggle
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-4 px-5 py-4">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)' }}
                  >
                    <Building2 size={16} style={{ color: '#4F46E5' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[14px] font-bold text-gray-900">{dept.name}</span>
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
                          className="h-8 rounded-lg flex items-center justify-center gap-1.5 hover:bg-gray-100 transition-all text-[12px] font-semibold text-gray-400 px-3 py-1.5"
                          title="Edit"
                        >
                          <Pencil size={12} /> Edit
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

      <div className="flex items-center gap-4 py-4">
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold text-gray-400">
            Showing {rangeStart}-{rangeEnd} of {total} departments
          </p>
        </div>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {toDelete && (
        <DeleteDepartmentModal
          name={toDelete.name}
          onConfirm={handleDelete}
          onClose={() => setToDelete(null)}
        />
      )}
      {toDeactivate && (
        <DeactivateDepartmentModal
          name={toDeactivate.name}
          onConfirm={confirmSetInactive}
          onClose={() => setToDeactivate(null)}
        />
      )}
      {toRevert && (
        <RevertDepartmentModal
          name={toRevert.name}
          onConfirm={confirmRevert}
          onClose={() => setToRevert(null)}
        />
      )}
    </div>
  );
}
