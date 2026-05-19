/**
 * PE-261 — Configure drawer for a connected integration provider.
 *
 * Right-side fixed overlay, 580 px wide, mirrors TemplateEditorDrawer's
 * z-index pattern (z-40 backdrop, z-50 panel). Loads the current config
 * via useIntegrationConfig and renders DynamicConfigForm against the
 * provider's Zod schema from `@payezy/contracts`.
 *
 * Permission gating: this component never mounts when the user lacks
 * `:manage` (the ProviderCard's Configure button is hidden upstream).
 * Defence-in-depth: the Save button stays disabled if the API rejects
 * with 403 during the mutation.
 */

'use client';

import { X } from 'lucide-react';
import { Button } from '@payezy/ui';
import { INTEGRATION_PROVIDER_REGISTRY, type IntegrationProvider } from '@payezy/contracts';

import { useIntegrationConfig } from '@/features/recruit/hooks/useIntegrationConfig';
import { useUpdateIntegrationConfig } from '@/features/recruit/hooks/useUpdateIntegrationConfig';
import { useUiStore } from '@/features/recruit/stores/uiStore';

import DynamicConfigForm from './DynamicConfigForm';

const FORM_ID = 'integrations-configure-form';

interface ConfigureDrawerProps {
  providerKey: IntegrationProvider;
  onClose: () => void;
}

export default function ConfigureDrawer({ providerKey, onClose }: ConfigureDrawerProps) {
  const meta = INTEGRATION_PROVIDER_REGISTRY[providerKey];
  const configQuery = useIntegrationConfig(providerKey);
  const updateMutation = useUpdateIntegrationConfig();
  const addToast = useUiStore((s) => s.addToast);

  const handleSubmit = (config: unknown): void => {
    updateMutation.mutate(
      { provider: providerKey, config },
      {
        onSuccess: () => {
          addToast({
            type: 'success',
            title: `${meta.displayName} settings saved`,
          });
          onClose();
        },
        onError: (err) => {
          const message =
            (err as { message?: string })?.message ?? 'Could not save settings. Please try again.';
          addToast({ type: 'error', title: 'Save failed', description: message });
        },
      },
    );
  };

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
        aria-label={`Configure ${meta.displayName}`}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div>
            <h2 className="text-[18px] font-bold text-slate-900">Configure {meta.displayName}</h2>
            <p className="text-[12px] text-slate-500 mt-0.5">{meta.description}</p>
          </div>
          <Button variant="ghost" onClick={onClose} className="w-8 h-8 p-0" aria-label="Close">
            <X size={16} />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {configQuery.isLoading && (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-10 rounded-lg bg-slate-50 animate-pulse" />
              ))}
            </div>
          )}
          {configQuery.isError && (
            <ConfigErrorState error={configQuery.error} providerName={meta.displayName} />
          )}
          {configQuery.isSuccess && (
            <DynamicConfigForm
              schema={meta.configSchema}
              initialConfig={configQuery.data.config}
              onSubmit={handleSubmit}
              busy={updateMutation.isPending}
              formId={FORM_ID}
            />
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderTop: '1px solid #F1F5F9' }}
        >
          <Button variant="outline" onClick={onClose} disabled={updateMutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="primary"
            disabled={!configQuery.isSuccess || updateMutation.isPending}
          >
            {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </>
  );
}

interface ConfigErrorStateProps {
  error: unknown;
  providerName: string;
}

function ConfigErrorState({ error, providerName }: ConfigErrorStateProps) {
  const code = (error as { statusCode?: number })?.statusCode;
  const message =
    code === 404
      ? `${providerName} isn't connected yet. Click Connect on the card first.`
      : code === 403
        ? "You don't have permission to view this configuration."
        : 'Could not load configuration. Please try again.';
  return <p className="text-[13px] text-slate-600">{message}</p>;
}
