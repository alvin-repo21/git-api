'use client';

/**
 * LoginPage — 3-state login flow:
 *
 *   1. Login form (email + password)
 *   2. MFA verification (6-digit TOTP code)
 *   3. Tenant picker (select from multiple tenants)
 *
 * After successful auth, populates authStore and redirects to dashboard.
 */

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';

import { useAuthStore } from '../../stores/authStore';
import * as authApi from '../../../../lib/auth/auth-api';
import type {
  MfaChallengeResponse,
  TenantPickerResponse,
  AuthApiError,
} from '../../../../lib/auth/auth-api';

// ── Zod schemas ───────────────────────────────────────────────────────────────

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
type LoginFormData = z.infer<typeof loginSchema>;

const mfaSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Enter a 6-digit code'),
});
type MfaFormData = z.infer<typeof mfaSchema>;

// ── State machine ─────────────────────────────────────────────────────────────

type LoginState =
  | { step: 'credentials' }
  | { step: 'mfa'; challengeToken: string }
  | { step: 'tenantPicker'; selectionToken: string; tenants: Array<{ id: string; name: string }> };

// ── Component ─────────────────────────────────────────────────────────────────

export function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setFromToken = useAuthStore((s) => s.setFromToken);

  const [state, setState] = React.useState<LoginState>({ step: 'credentials' });
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  // ?reset=success arrives after a completed reset-password flow.
  const showResetSuccess = searchParams.get('reset') === 'success';

  // Handle successful token response
  const handleSuccess = React.useCallback(
    (accessToken: string) => {
      setFromToken(accessToken);
      // In dev proxy mode the auth-service's has_session cookie is scoped to
      // .payezypro.co.uk and won't be present on localhost. Set it manually
      // so the Next.js middleware allows navigation to protected routes.
      if (process.env.NODE_ENV === 'development') {
        document.cookie = 'has_session=1; path=/';
      }
      router.push('/recruit/dashboard');
    },
    [setFromToken, router],
  );

  // Extract user-friendly error message.
  // BR-003: Invalid credentials must not reveal whether email or password is wrong —
  // surface a single generic message for any 401 on login. The API may emit either
  // INVALID_CREDENTIALS (specific) or UNAUTHORIZED (after the global exception
  // filter normalises it); both mean the same thing to the user on the login form.
  const getErrorMessage = (err: unknown): string => {
    if (err && typeof err === 'object' && 'error' in err) {
      const apiErr = err as AuthApiError;
      if (apiErr.error.code === 'INVALID_CREDENTIALS' || apiErr.error.code === 'UNAUTHORIZED') {
        return 'Invalid email or password';
      }
      return apiErr.error.message;
    }
    return 'Something went wrong. Please try again.';
  };

  // ── Step 1: Login form ────────────────────────────────────────────────────

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onLoginSubmit = async (data: LoginFormData) => {
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await authApi.login(data.email, data.password);

      if ('mfaRequired' in result) {
        setState({ step: 'mfa', challengeToken: (result as MfaChallengeResponse).challengeToken });
      } else if ('tenantPicker' in result) {
        const picker = result as TenantPickerResponse;
        setState({ step: 'tenantPicker', selectionToken: picker.selectionToken, tenants: picker.tenants });
      } else {
        handleSuccess(result.accessToken);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Step 2: MFA form ──────────────────────────────────────────────────────

  const mfaForm = useForm<MfaFormData>({
    resolver: zodResolver(mfaSchema),
    defaultValues: { code: '' },
  });

  const onMfaSubmit = async (data: MfaFormData) => {
    if (state.step !== 'mfa') return;
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await authApi.verifyMfa(state.challengeToken, data.code);

      if ('tenantPicker' in result) {
        const picker = result as TenantPickerResponse;
        setState({ step: 'tenantPicker', selectionToken: picker.selectionToken, tenants: picker.tenants });
      } else {
        handleSuccess(result.accessToken);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Step 3: Tenant picker ─────────────────────────────────────────────────

  const onTenantSelect = async (tenantId: string) => {
    if (state.step !== 'tenantPicker') return;
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await authApi.selectTenant(state.selectionToken, tenantId);
      handleSuccess(result.accessToken);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="w-full max-w-md">
      <div className="bg-surface rounded-card shadow-card p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">PayEzy</h1>
          <p className="text-foreground-muted mt-1">
            {state.step === 'credentials' && 'Sign in to your account'}
            {state.step === 'mfa' && 'Enter your verification code'}
            {state.step === 'tenantPicker' && 'Select your organisation'}
          </p>
        </div>

        {/* Reset-success banner — only on the credentials step, hide once the
            user starts interacting (any error or step change clears the URL
            cue's relevance). */}
        {showResetSuccess && state.step === 'credentials' && !error && (
          <div className="mb-4 p-3 rounded-lg bg-success/10 text-success text-sm flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <span>Password reset successfully. Please sign in with your new password.</span>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-danger/10 text-danger text-sm">
            {error}
          </div>
        )}

        {/* Step 1: Credentials */}
        {state.step === 'credentials' && (
          <form noValidate onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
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
                  {...loginForm.register('email')}
                />
              </div>
              {loginForm.formState.errors.email && (
                <p className="mt-1 text-xs text-danger">{loginForm.formState.errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1">
                Password <span aria-hidden="true" className="text-danger">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  aria-required="true"
                  placeholder="Enter your password"
                  className="w-full h-10 pl-10 pr-10 rounded-button border border-border bg-background text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary"
                  {...loginForm.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted hover:text-foreground focus:outline-none focus:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {loginForm.formState.errors.password && (
                <p className="mt-1 text-xs text-danger">{loginForm.formState.errors.password.message}</p>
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
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>

            <div className="text-center">
              <Link
                href="/forgot-password"
                className="text-sm text-primary hover:underline focus:outline-none focus:underline"
              >
                Forgot password?
              </Link>
            </div>
          </form>
        )}

        {/* Step 2: MFA */}
        {state.step === 'mfa' && (
          <form onSubmit={mfaForm.handleSubmit(onMfaSubmit)} className="space-y-4">
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-foreground mb-1">
                Verification code
              </label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={6}
                className="w-full h-12 text-center text-2xl tracking-[0.5em] rounded-button border border-border bg-background text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary"
                {...mfaForm.register('code')}
              />
              {mfaForm.formState.errors.code && (
                <p className="mt-1 text-xs text-danger">{mfaForm.formState.errors.code.message}</p>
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
                  Verifying...
                </>
              ) : (
                'Verify'
              )}
            </button>

            <button
              type="button"
              className="w-full text-sm text-foreground-muted hover:text-foreground"
              onClick={() => {
                setState({ step: 'credentials' });
                setError(null);
              }}
            >
              Back to sign in
            </button>
          </form>
        )}

        {/* Step 3: Tenant Picker */}
        {state.step === 'tenantPicker' && (
          <div className="space-y-3">
            {state.tenants.map((tenant) => (
              <button
                key={tenant.id}
                type="button"
                disabled={isSubmitting}
                onClick={() => onTenantSelect(tenant.id)}
                className="w-full flex items-center gap-3 p-4 rounded-lg border border-border bg-background hover:bg-subtle hover:border-primary transition-colors text-left disabled:opacity-50"
              >
                <Building2 className="w-5 h-5 text-primary shrink-0" />
                <span className="font-medium text-foreground">{tenant.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
