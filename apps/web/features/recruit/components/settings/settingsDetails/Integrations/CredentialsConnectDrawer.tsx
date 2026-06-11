/**
 * PE-279 — Connect drawer for a credentials-paste provider.
 *
 * The non-OAuth counterpart to the popup connect flow: instead of launching an
 * authorize popup, it renders a CredentialsForm built from the provider's
 * `credentialsSchema` and POSTs the bag to /:provider/credentials. Mirrors
 * ConfigureDrawer's shell. On success the drawer closes and the overview
 * refetches (via useConnectCredentials' cache invalidation). Invalid (400) and
 * already-connected (409) surface inline above the form.
 */

'use client';

import { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { Button } from '@payezy/ui';
import { INTEGRATION_PROVIDER_REGISTRY, type IntegrationProvider } from '@payezy/contracts';

import { useConnectCredentials } from '@/features/recruit/hooks/useConnectCredentials';
import { useUiStore } from '@/features/recruit/stores/uiStore';

import CredentialsForm from './CredentialsForm';

const FORM_ID = 'integrations-credentials-form';

interface CredentialsConnectDrawerProps {
  providerKey: IntegrationProvider;
  onClose: () => void;
}

export default function CredentialsConnectDrawer({
  providerKey,
  onClose,
}: CredentialsConnectDrawerProps) {
  const meta = INTEGRATION_PROVIDER_REGISTRY[providerKey];
  const connectMutation = useConnectCredentials();
  const addToast = useUiStore((s) => s.addToast);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (credentials: Record<string, string>): void => {
    setFormError(null);
    connectMutation.mutate(
      { provider: providerKey, credentials },
      {
        onSuccess: () => {
          addToast({ type: 'success', title: `Connected to ${meta.displayName}` });
          onClose();
        },
        onError: (err) => {
          const code = (err as { statusCode?: number })?.statusCode;
          if (code === 400) {
            // PE-286 — surface the provider's own message (e.g. iCloud's
            // app-specific-password / 2FA guidance) when present.
            const message = (err as { message?: string })?.message;
            setFormError(message ?? 'The credentials were rejected. Check them and try again.');
          } else if (code === 409) {
            setFormError(
              `${meta.displayName} is already connected — disconnect first to reconnect.`,
            );
          } else {
            const message =
              (err as { message?: string })?.message ?? 'Could not connect. Please try again.';
            addToast({ type: 'error', title: 'Connection failed', description: message });
          }
        },
      },
    );
  };

  // Defensive: this drawer only opens for credentials providers, which always
  // declare a credentialsSchema. Render nothing if somehow opened otherwise.
  if (meta.authFlow !== 'credentials' || !meta.credentialsSchema) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-60 h-full"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="fixed top-0 right-0 z-60 flex flex-col h-full bg-white shadow-2xl"
        style={{ width: 580, maxWidth: 'calc(100vw - 32px)' }}
        role="dialog"
        aria-label={`Connect ${meta.displayName}`}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div>
            <h2 className="text-[18px] font-bold text-slate-900">Connect {meta.displayName}</h2>
            <p className="text-[12px] text-slate-500 mt-0.5">{meta.description}</p>
          </div>
          <Button variant="ghost" onClick={onClose} className="w-8 h-8 p-0" aria-label="Close">
            <X size={16} />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {formError && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-700"
            >
              {formError}
            </div>
          )}
          {/* PE-286 — optional provider setup help link (e.g. how to create an
              Apple app-specific password). */}
          {meta.credentialsHelpUrl && (
            <a
              href={meta.credentialsHelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-4 inline-flex items-center gap-1 text-[12px] font-medium text-indigo-600 hover:text-indigo-700"
            >
              {meta.credentialsHelpLabel ?? 'Setup help'}
              <ExternalLink size={12} />
            </a>
          )}
          <CredentialsForm
            schema={meta.credentialsSchema}
            onSubmit={handleSubmit}
            busy={connectMutation.isPending}
            formId={FORM_ID}
          />
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderTop: '1px solid #F1F5F9' }}
        >
          <Button variant="outline" onClick={onClose} disabled={connectMutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="primary"
            disabled={connectMutation.isPending}
          >
            {connectMutation.isPending ? 'Connecting…' : 'Connect'}
          </Button>
        </div>
      </div>
    </>
  );
}
