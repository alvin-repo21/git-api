'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PencilLine, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@payezy/ui';

import type { TeamMemberResponse, UpdateTeamMember } from '@payezy/contracts';

import { useUpdateTeamMember } from '@/features/recruit/hooks/useUpdateTeamMember';
import { ACCESS_LEVEL_LABELS, ACCESS_LEVEL_OPTIONS } from '@/features/recruit/lib/access-level';
import {
  editTeamMemberFormSchema,
  type EditTeamMemberFormValues,
} from '@/features/recruit/schemas/edit-team-member.schema';
import { useUiStore } from '@/features/recruit/stores/uiStore';

interface Props {
  open: boolean;
  member: TeamMemberResponse | null;
  onOpenChange: (open: boolean) => void;
}

export default function EditTeamMemberSheet({ open, member, onOpenChange }: Props) {
  if (!open || !member) return null;
  // Key on the member id so the form remounts per member, seeding defaultValues
  // (incl. the Access Level select) directly from the member. PE-408: a
  // post-mount reset() didn't reflect in the controlled Select, leaving Access
  // Level blank; mounting fresh with the value avoids that entirely.
  return <EditTeamMemberForm key={member.id} member={member} onOpenChange={onOpenChange} />;
}

function EditTeamMemberForm({
  member,
  onOpenChange,
}: {
  member: TeamMemberResponse;
  onOpenChange: (open: boolean) => void;
}) {
  const addToast = useUiStore((s) => s.addToast);
  const { mutateAsync, error: mutationError, reset: resetMutation } = useUpdateTeamMember();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting, isDirty, dirtyFields },
  } = useForm<EditTeamMemberFormValues>({
    resolver: zodResolver(editTeamMemberFormSchema),
    defaultValues: {
      fullName: member.fullName ?? '',
      title: member.title ?? '',
      department: member.department ?? '',
      accessLevel: member.accessLevel,
    },
  });

  const apiError = extractApiError(mutationError);
  const displayName = member.fullName ?? member.email;

  async function onSubmit(values: EditTeamMemberFormValues) {
    // Build a diff-only payload — only send fields the user actually touched
    const body: UpdateTeamMember = {};
    if (dirtyFields.fullName) body.fullName = values.fullName || undefined;
    if (dirtyFields.department) body.department = values.department ? values.department : null;
    if (dirtyFields.accessLevel) body.accessLevel = values.accessLevel;

    if (Object.keys(body).length === 0) {
      onOpenChange(false);
      return;
    }

    await mutateAsync({ id: member.id, body });

    const roleChanged = dirtyFields.accessLevel && values.accessLevel !== member.accessLevel;
    addToast({
      type: 'success',
      title: roleChanged
        ? `${displayName}'s role updated to ${ACCESS_LEVEL_LABELS[values.accessLevel]}`
        : `${displayName} updated`,
    });
    onOpenChange(false);
  }

  function handleClose() {
    resetMutation();
    onOpenChange(false);
  }

  return (
    <>
      <div
        className="fixed inset-0 z-60 h-full"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={handleClose}
      />
      <div
        className="fixed top-0 right-0 z-60 flex flex-col h-full bg-white shadow-2xl"
        style={{ width: 480, maxWidth: 'calc(100vw - 32px)' }}
      >
        <div
          className="flex items-center justify-between shrink-0 px-6 py-4"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="flex items-center justify-center rounded-lg"
              style={{
                width: 32,
                height: 32,
                background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
              }}
            >
              <PencilLine size={15} color="white" />
            </div>
            <span className="text-[15px] font-semibold text-slate-800">Edit team member</span>
          </div>
          <button
            onClick={handleClose}
            className="flex items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            style={{ width: 28, height: 28 }}
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col flex-1 overflow-y-auto"
          noValidate
        >
          <div className="flex flex-col gap-4 px-6 py-5">
            <Field label="Full name" error={errors.fullName?.message}>
              <input
                {...register('fullName')}
                placeholder="e.g. Jane Doe"
                className={inputClass(!!errors.fullName)}
              />
            </Field>

            <ReadOnlyField label="Email address" value={member.email} />

            <Field label="Job title" error={errors.title?.message}>
              <input
                {...register('title')}
                placeholder="e.g. Senior Recruiter"
                className={inputClass(!!errors.title)}
              />
            </Field>

            <Field label="Access level" required error={errors.accessLevel?.message}>
              <Controller
                name="accessLevel"
                control={control}
                render={({ field }) => (
                  <Select value={field.value ?? ''} onValueChange={field.onChange}>
                    <SelectTrigger className={triggerClass(!!errors.accessLevel)}>
                      <SelectValue placeholder="Select an access level…" />
                    </SelectTrigger>
                    <SelectContent>
                      {ACCESS_LEVEL_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field label="Department" error={errors.department?.message}>
              <input
                {...register('department')}
                placeholder="e.g. Engineering, Human Resources"
                className={inputClass(!!errors.department)}
              />
            </Field>
          </div>

          {apiError && (
            <div
              className="mx-6 mb-2 rounded-[8px] px-3 py-2.5 text-[12px] text-red-700"
              style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}
            >
              {apiError}
            </div>
          )}

          <div
            className="flex items-center justify-between shrink-0 px-6 py-4 mt-auto"
            style={{ borderTop: '1px solid #F1F5F9' }}
          >
            <button
              type="button"
              onClick={handleClose}
              className="text-[13px] font-medium text-slate-600 hover:text-slate-800 rounded-[8px] px-4 transition-colors"
              style={{ height: 34 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isDirty}
              className="text-[13px] font-semibold text-white rounded-xl px-5 transition-opacity disabled:opacity-60"
              style={{ height: 36, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
            >
              {isSubmitting ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string | null | undefined;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-slate-600 mb-1">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-slate-600 mb-1">{label}</label>
      <div
        className="h-8.5 rounded-[8px] px-3 text-[13px] text-slate-700 font-medium flex items-center"
        style={{ background: '#F8FAFC', border: '1px solid #E5E7EB' }}
      >
        {value}
      </div>
    </div>
  );
}

function inputClass(hasError: boolean) {
  const base =
    'w-full h-[34px] rounded-[8px] text-[13px] font-medium text-slate-700 outline-none bg-[#FAFAFA] px-3 transition-colors';
  const border = hasError
    ? 'border-[1.5px] border-red-400 focus:border-red-500'
    : 'border-[1.5px] border-[#E5E7EB] focus:border-indigo-400';
  return `${base} ${border}`;
}

function triggerClass(hasError: boolean) {
  const base = 'w-full h-[34px] rounded-[8px] text-[13px] font-medium bg-[#FAFAFA] px-3';
  const border = hasError ? 'border-red-400' : 'border-[#E5E7EB]';
  return `${base} ${border}`;
}

function extractApiError(err: unknown): string | null {
  if (!err) return null;
  if (typeof err === 'object' && err !== null) {
    const env = err as Record<string, unknown>;
    const nested = env['error'];
    if (typeof nested === 'object' && nested !== null) {
      const msg = (nested as Record<string, unknown>)['message'];
      if (typeof msg === 'string') return msg;
    }
    if (typeof env['message'] === 'string') return env['message'];
  }
  return String(err);
}
