'use client';

import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, X } from 'lucide-react';
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SELECT_NONE,
  toSelectValue,
  fromSelectValue,
} from '@payezy/ui';

import type { InviteTeamMember } from '@payezy/contracts';

import { useInviteTeamMember } from '@/features/recruit/hooks/useInviteTeamMember';
import { useDepartments } from '@/features/recruit/hooks/useRefData';
import { ACCESS_LEVEL_LABELS, ACCESS_LEVEL_OPTIONS } from '@/features/recruit/lib/access-level';
import {
  inviteTeamMemberFormSchema,
  type InviteTeamMemberFormValues,
} from '@/features/recruit/schemas/invite-team-member.schema';
import { useUiStore } from '@/features/recruit/stores/uiStore';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function InviteTeamMemberSheet({ open, onOpenChange }: Props) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InviteTeamMemberFormValues>({
    resolver: zodResolver(inviteTeamMemberFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      title: '',
      department: '',
      // No preselected access level — the user must choose one explicitly (PE-379).
      // The Select renders its placeholder while this is unset; submitting without a
      // choice fails the schema's required-enum check.
    },
  });

  const { mutateAsync, error: mutationError, reset: resetMutation } = useInviteTeamMember();
  const addToast = useUiStore((s) => s.addToast);
  const { data: departmentsData } = useDepartments();
  const activeDepartments = (departmentsData ?? []).filter((d) => d.isActive);

  useEffect(() => {
    if (!open) {
      reset();
      resetMutation();
    }
  }, [open, reset, resetMutation]);

  const apiError = extractApiError(mutationError);

  async function onSubmit(values: InviteTeamMemberFormValues) {
    const payload: InviteTeamMember = {
      email: values.email,
      accessLevel: values.accessLevel,
      ...(values.fullName ? { fullName: values.fullName } : {}),
      ...(values.title ? { title: values.title } : {}),
      ...(values.department ? { department: values.department } : {}),
    };
    await mutateAsync(payload);
    addToast({
      type: 'success',
      title: 'Invitation sent',
      description: `${values.email} has been invited as ${ACCESS_LEVEL_LABELS[values.accessLevel]}.`,
    });
    reset();
    onOpenChange(false);
  }

  function handleClose() {
    reset();
    onOpenChange(false);
  }

  if (!open) return null;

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
              <Mail size={15} color="white" />
            </div>
            <span className="text-[15px] font-semibold text-slate-800">Invite Team Member</span>
          </div>
          <Button
            variant="ghost"
            onClick={handleClose}
            className="flex items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors p-0 w-8 h-8"
            aria-label="Close"
          >
            <X size={15} />
          </Button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col flex-1 overflow-y-auto"
          noValidate
        >
          <div className="flex flex-col gap-4 px-6 py-5">
            <Field label="Full Name" error={errors.fullName?.message}>
              <Input
                {...register('fullName')}
                placeholder="Optional — they can set it when they accept"
                className={`${inputClass(!!errors.fullName)} h-9.5! rounded-xl`}
              />
            </Field>

            <Field label="Email Address" required error={errors.email?.message}>
              <Input
                {...register('email')}
                type="email"
                placeholder="jane.smith@example.com"
                className={`${inputClass(!!errors.email)} h-9.5! rounded-xl`}
              />
            </Field>

            <Field label="Job Title" error={errors.title?.message}>
              <Input
                {...register('title')}
                placeholder="e.g. Senior Recruiter"
                className={`${inputClass(!!errors.title)} h-9.5! rounded-xl`}
              />
            </Field>

            <Field label="Access Level" required error={errors.accessLevel?.message}>
              <Controller
                name="accessLevel"
                control={control}
                render={({ field }) => (
                  <Select value={field.value ?? ''} onValueChange={field.onChange}>
                    <SelectTrigger
                      className={`${triggerClass(!!errors.accessLevel)} h-9.5! rounded-xl w-full`}
                    >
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
              <Controller
                name="department"
                control={control}
                render={({ field }) => (
                  <Select
                    value={toSelectValue(field.value)}
                    onValueChange={(v) => field.onChange(fromSelectValue(v))}
                  >
                    <SelectTrigger className="w-full h-9.5! rounded-xl">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={SELECT_NONE}>Select department</SelectItem>
                      {activeDepartments.map((d) => (
                        <SelectItem key={d.id} value={d.name}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <div
              className="rounded-[8px] p-3 text-[12px] text-slate-700 leading-relaxed mt-2"
              style={{ background: '#EFF6FF', border: '1px solid #BFDBFE' }}
            >
              The invited member will receive an email with a link to set up their account. The
              invitation expires in 7 days.
            </div>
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
            <Button
              variant="outline"
              onClick={handleClose}
              className="text-[13px] font-medium text-slate-600 hover:text-slate-800 rounded-[8px] px-4 transition-colors h-10"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={isSubmitting}
              className="text-[13px] font-semibold text-white rounded-xl px-5 transition-opacity disabled:opacity-60 h-10"
            >
              {isSubmitting ? 'Sending…' : 'Send Invitation'}
            </Button>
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
      <Label className="block text-[12px] font-medium text-slate-600 mb-1">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </Label>
      {children}
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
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
