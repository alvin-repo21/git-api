'use client';

/**
 * ResetPasswordPage — sets a new password using the token from the email link.
 *
 * Reads `?token=...` from the URL. On success, redirects to /login with a
 * notice param so the login page can show "Password reset — please sign in".
 *
 * The API surfaces 400 on any token failure (invalid / expired / already
 * used) with the structured `code` swallowed by the global exception filter,
 * so we show one generic message — knowing *why* the token failed doesn't
 * change what the user does next (request a new link).
 */

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react';

import * as authApi from '../../../../lib/auth/auth-api';
import type { AuthApiError } from '../../../../lib/auth/auth-api';

const resetSchema = z
  .object({
    newPassword: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be 128 characters or fewer'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetFormData = z.infer<typeof resetSchema>;

export function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const form = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  // No token in URL — surface a clear error and a path back.
  if (!token) {
    return (
      <div className="w-full max-w-md">
        <div className="bg-surface rounded-card shadow-card p-8 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Invalid reset link</h1>
          <p className="text-foreground-muted mb-6">
            This page must be opened from the link in your password-reset email.
          </p>
          <Link
            href="/forgot-password"
            className="inline-block h-12 px-6 leading-[3rem] rounded-button bg-primary text-white font-bold text-sm hover:opacity-90 transition-opacity"
          >
            Request a new link
          </Link>
        </div>
      </div>
    );
  }

  const onSubmit = async (data: ResetFormData) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await authApi.resetPassword(token, data.newPassword);
      // Redirect to login with a banner cue.
      router.push('/login?reset=success');
    } catch (err) {
      // Any 400 from the API means the token is no longer valid (bad / expired
      // / used). The structured code is currently swallowed by the global
      // exception filter, so we show one generic message regardless.
      if (err && typeof err === 'object' && 'error' in err) {
        const apiErr = err as AuthApiError;
        // Surface validation errors verbatim (e.g. password too short — though
        // the client schema also catches this), generic message otherwise.
        if (apiErr.error.code === 'VALIDATION_ERROR' && apiErr.error.message) {
          setError(
            'This reset link is no longer valid. It may have expired or already been used. Please request a new one.',
          );
        } else {
          setError(apiErr.error.message ?? 'Something went wrong. Please try again.');
        }
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-surface rounded-card shadow-card p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">Set a new password</h1>
          <p className="text-foreground-muted mt-1">Choose a password you haven&apos;t used before.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>
        )}

        <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-foreground mb-1">
              New password <span aria-hidden="true" className="text-danger">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
              <input
                id="newPassword"
                type={showNewPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                aria-required="true"
                placeholder="At least 8 characters"
                className="w-full h-10 pl-10 pr-10 rounded-button border border-border bg-background text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary"
                {...form.register('newPassword')}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((v) => !v)}
                aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showNewPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted hover:text-foreground focus:outline-none focus:text-foreground"
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {form.formState.errors.newPassword && (
              <p className="mt-1 text-xs text-danger">
                {form.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Confirm new password <span aria-hidden="true" className="text-danger">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                aria-required="true"
                placeholder="Re-enter your new password"
                className="w-full h-10 pl-10 pr-10 rounded-button border border-border bg-background text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary"
                {...form.register('confirmPassword')}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showConfirmPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted hover:text-foreground focus:outline-none focus:text-foreground"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {form.formState.errors.confirmPassword && (
              <p className="mt-1 text-xs text-danger">
                {form.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 rounded-button bg-primary text-white font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Updating...
              </>
            ) : (
              'Update password'
            )}
          </button>

          <div className="text-center">
            <Link
              href="/login"
              className="text-sm text-primary hover:underline focus:outline-none focus:underline"
            >
              Back to sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
