/**
 * Cloudflare Turnstile site key (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`) accessor.
 *
 * When the env var is unset (current dev state until the secrets are
 * provisioned on Vercel + Container Apps), the apply form short-circuits the
 * widget and submits a fixed `"dev-skip"` token. The backend's
 * `TurnstileService` mirrors this — if its `TURNSTILE_SECRET_KEY` is unset, it
 * skips verification entirely. Together they let the FE land before infra is
 * configured; once both keys are set, the widget renders + the backend
 * verifies, no code change needed.
 */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ''
export const isTurnstileEnabled = TURNSTILE_SITE_KEY.length > 0
export const TURNSTILE_DEV_SKIP_TOKEN = 'dev-skip'
