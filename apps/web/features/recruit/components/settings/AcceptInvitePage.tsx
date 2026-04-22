'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Mail, ShieldAlert } from 'lucide-react';

import { useAcceptInvite } from '../../hooks/useAcceptInvite';
import { useValidateInvite } from '../../hooks/useValidateInvite';
import { ACCESS_LEVEL_LABELS } from '../../lib/access-level';
import {
  acceptInviteFormSchema,
  type AcceptInviteFormValues,
} from '../../schemas/accept-invite.schema';
import { useUiStore } from '../../stores/uiStore';

interface Props {
  token: string;
}

export function AcceptInvitePage({ token }: Props) {
  const router = useRouter();
  const addToast = useUiStore((s) => s.addToast);
  const { data: invite, isLoading, error } = useValidateInvite(token);
  const acceptMutation = useAcceptInvite();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AcceptInviteFormValues>({
    resolver: zodResolver(acceptInviteFormSchema),
    defaultValues: {
      fullName: '',
      password: '',
      confirmPassword: '',
    },
  });

  // Pre-fill fullName once the invite payload arrives
  useEffect(() => {
    if (invite) {
      reset({
        fullName: invite.fullName ?? '',
        password: '',
        confirmPassword: '',
      });
    }
  }, [invite, reset]);

  async function onSubmit(values: AcceptInviteFormValues) {
    if (!invite) return;
    try {
      await acceptMutation.mutateAsync({
        email: invite.email,
        password: values.password,
        tenantId: invite.tenantId,
        branchId: invite.branchId,
        invitationToken: token,
      });
      addToast({
        type: 'success',
        title: 'Welcome to PayEzy',
        description: 'Your account is ready — taking you to the dashboard.',
      });
      router.push('/recruit/dashboard');
    } catch {
      // Error surfaces via acceptMutation.error below; nothing to do here
    }
  }

  const acceptError = extractApiError(acceptMutation.error);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4 py-10">
      <div
        className="w-full bg-white rounded-2xl shadow-xl flex flex-col"
        style={{ maxWidth: 480 }}
      >
        <div className="flex items-center gap-3 px-8 py-6" style={{ borderBottom: '1px solid #F1F5F9' }}>
          <div
            className="flex items-center justify-center rounded-xl"
            style={{
              width: 40,
              height: 40,
              background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
            }}
          >
            <Mail size={18} color="white" />
          </div>
          <div>
            <h1 className="text-[18px] font-semibold text-slate-900">Accept your invitation</h1>
            <p className="text-[12px] text-slate-500">Complete your account to join the workspace</p>
          </div>
        </div>

        {isLoading && (
          <div className="flex flex-col items-center gap-3 px-8 py-16">
            <Loader2 className="animate-spin text-indigo-500" size={28} />
            <p className="text-[13px] text-slate-500">Verifying your invitation…</p>
          </div>
        )}

        {!isLoading && error && <TokenError error={error} />}

        {!isLoading && !error && invite && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4 px-8 py-6"
            noValidate
          >
            <ReadOnlyField label="Email" value={invite.email} />
            {invite.title && <ReadOnlyField label="Job title" value={invite.title} />}
            <ReadOnlyField
              label="Access level"
              value={ACCESS_LEVEL_LABELS[invite.accessLevel] ?? invite.accessLevel}
            />

            <Field label="Full name" required error={errors.fullName?.message}>
              <input
                {...register('fullName')}
                placeholder="e.g. Jane Doe"
                className={inputClass(!!errors.fullName)}
              />
            </Field>

            <Field label="Password" required error={errors.password?.message}>
              <input
                {...register('password')}
                type="password"
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                className={inputClass(!!errors.password)}
              />
            </Field>

            <Field label="Confirm password" required error={errors.confirmPassword?.message}>
              <input
                {...register('confirmPassword')}
                type="password"
                placeholder="Re-enter your password"
                autoComplete="new-password"
                className={inputClass(!!errors.confirmPassword)}
              />
            </Field>

            {acceptError && (
              <div
                className="rounded-[8px] px-3 py-2.5 text-[12px] text-red-700"
                style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}
              >
                {acceptError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || acceptMutation.isPending}
              className="flex items-center justify-center gap-2 text-[13px] font-semibold text-white rounded-xl transition-opacity hover:opacity-90 disabled:opacity-60 mt-2"
              style={{ height: 40, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
            >
              {isSubmitting || acceptMutation.isPending ? (
                <>
                  <Loader2 className="animate-spin" size={15} /> Creating your account…
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} /> Accept invitation
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function TokenError({ error }: { error: unknown }) {
  const message = extractApiError(error);
  const code = extractApiErrorCode(error);

  let title = 'Invitation invalid';
  let body =
    'This invitation link could not be verified. Ask the person who invited you to send a new invitation.';

  if (code === 'VALIDATION_ERROR') {
    title = 'Invitation link is malformed';
    body = 'The link appears to be incomplete. Try opening it from the original email.';
  } else if (message?.toLowerCase().includes('expired')) {
    title = 'Invitation has expired';
    body =
      'This invitation is no longer valid. Ask the admin to resend your invitation from their team settings.';
  } else if (code === 'NOT_FOUND') {
    title = 'Invitation not found';
    body =
      'This invitation may already have been used or was cancelled. Contact your admin if you believe this is a mistake.';
  }

  return (
    <div className="flex flex-col items-center gap-3 px-8 py-12 text-center">
      <div
        className="flex items-center justify-center rounded-full"
        style={{ width: 56, height: 56, background: '#FEF2F2' }}
      >
        <ShieldAlert size={26} color="#DC2626" />
      </div>
      <h2 className="text-[15px] font-semibold text-slate-800">{title}</h2>
      <p className="text-[13px] text-slate-600 max-w-[340px] leading-relaxed">{body}</p>
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-slate-600 mb-1">{label}</label>
      <div
        className="h-[34px] rounded-[8px] px-3 text-[13px] text-slate-700 font-medium flex items-center"
        style={{ background: '#F8FAFC', border: '1px solid #E5E7EB' }}
      >
        {value}
      </div>
    </div>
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

function inputClass(hasError: boolean) {
  const base =
    'w-full h-[34px] rounded-[8px] text-[13px] font-medium text-slate-700 outline-none bg-[#FAFAFA] px-3 transition-colors';
  const border = hasError
    ? 'border-[1.5px] border-red-400 focus:border-red-500'
    : 'border-[1.5px] border-[#E5E7EB] focus:border-indigo-400';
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

function extractApiErrorCode(err: unknown): string | null {
  if (typeof err === 'object' && err !== null) {
    const env = err as Record<string, unknown>;
    const nested = env['error'];
    if (typeof nested === 'object' && nested !== null) {
      const code = (nested as Record<string, unknown>)['code'];
      if (typeof code === 'string') return code;
    }
  }
  return null;
}
