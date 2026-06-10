/**
 * PE-279 — CredentialsForm.
 *
 * Thin wrapper over DynamicConfigForm for the credentials-paste connect flow.
 * Reuses the same Zod-driven renderer (and its `.describe('{"widget":"password"}')`
 * masking support) so a credentials provider is "one registry entry" on the UI
 * side too. Extracted from the drawer for testability.
 */

'use client';

import { type ZodTypeAny } from 'zod';

import DynamicConfigForm from './DynamicConfigForm';

export interface CredentialsFormProps {
  /** Provider's credentialsSchema from INTEGRATION_PROVIDER_REGISTRY. */
  schema: ZodTypeAny;
  /** Submit handler — receives the validated credentials bag. */
  onSubmit: (credentials: Record<string, string>) => void;
  busy?: boolean;
  /** Form id so the drawer footer's Connect button can submit it. */
  formId?: string;
}

export default function CredentialsForm({
  schema,
  onSubmit,
  busy = false,
  formId = 'integrations-credentials-form',
}: CredentialsFormProps) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[12px] text-slate-500">
        Your credentials are encrypted and stored securely. They are never displayed again after
        saving.
      </p>
      <DynamicConfigForm
        schema={schema}
        initialConfig={{}}
        // DynamicConfigForm is generic (Record<string, unknown>) because it also
        // renders booleans/enums/arrays for `config` jsonb. Credential schemas are
        // flat ZodString leaves by convention, so the bag is always string-valued
        // here — the cast reflects that enforced shape (mirrors the backend cast in
        // integrations.controller.ts connectCredentials).
        onSubmit={(data) => onSubmit(data as Record<string, string>)}
        busy={busy}
        formId={formId}
      />
    </div>
  );
}
