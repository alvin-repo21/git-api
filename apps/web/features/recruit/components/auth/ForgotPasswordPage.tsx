'use client';

/**
 * ForgotPasswordPage — request a password-reset email.
 *
 * On submit the API always returns success (anti-enumeration), so we always
 * show the same confirmation screen regardless of whether the email exists.
 */

import * as React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Loader2, Mail } from 'lucide-react';

import * as authApi from '../../../../lib/auth/auth-api';

const forgotSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
});
type ForgotFormData = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const form = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotFormData) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await authApi.forgotPassword(data.email);
      setSubmittedEmail(data.email);
    } catch {
      // Even on transport failure, show the success screen — never confirm or
      // deny that the email exists. Log silently for ops.
      setSubmittedEmail(data.email);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-surface rounded-card shadow-card p-8">
        {submittedEmail === null ? (
          <>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-foreground">Forgot password?</h1>
              <p className="text-foreground-muted mt-1">
                Enter your email and we&apos;ll send you a link to reset it.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>
            )}

            <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">
                  Email <span aria-hidden="true" className="text-danger">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    aria-required="true"
                    placeholder="you@company.com"
                    className="w-full h-10 pl-10 pr-3 rounded-button border border-border bg-background text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary"
                    {...form.register('email')}
                  />
                </div>
                {form.formState.errors.email && (
                  <p className="mt-1 text-xs text-danger">{form.formState.errors.email.message}</p>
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
                    Sending...
                  </>
                ) : (
                  'Send reset link'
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
          </>
        ) : (
          <div className="text-center">
            <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-success" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Check your email</h1>
            <p className="text-foreground-muted mb-6">
              If an account exists for <strong className="text-foreground">{submittedEmail}</strong>,
              we&apos;ve sent it a link to reset your password. The link will expire in 60 minutes.
            </p>
            <p className="text-sm text-foreground-muted mb-6">
              Didn&apos;t get the email? Check your spam folder, or{' '}
              <button
                type="button"
                onClick={() => {
                  setSubmittedEmail(null);
                  form.reset();
                }}
                className="text-primary hover:underline focus:outline-none focus:underline"
              >
                try a different email
              </button>
              .
            </p>
            <Link
              href="/login"
              className="inline-block text-sm text-primary hover:underline focus:outline-none focus:underline"
            >
              Back to sign in
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
