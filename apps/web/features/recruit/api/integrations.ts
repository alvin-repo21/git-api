/**
 * Integrations API — all /recruit/integrations endpoints (PE-261).
 *
 * Backend contract: see packages/contracts/src/integrations/{registry,responses,types}
 * in payezy-api. The contract types we consume (IntegrationsOverviewResponse,
 * AuthorizeUrlResponse, ProviderConfigResponse, IntegrationProvider) all flow
 * through @payezy/contracts.
 *
 * Token plaintexts NEVER appear in any of these calls' request/response shapes —
 * encryption happens server-side (TokenVaultService) and access tokens stay
 * inside the recruit-service trust boundary.
 */

import type {
  AuthorizeUrlResponse,
  IntegrationProvider,
  IntegrationsOverviewResponse,
  ProviderConfigResponse,
} from '@payezy/contracts';

import { apiClient } from './client';

/**
 * Fetches the categorised provider list + summary counts for the current
 * tenant. Returns 403 when the JWT's role lacks `recruit:integrations:read`
 * (per PE-260 seed: admin + manager only).
 */
export async function fetchIntegrationsOverview(
  tenantId: string,
): Promise<IntegrationsOverviewResponse> {
  return apiClient<IntegrationsOverviewResponse>('/recruit/integrations/providers', {
    tenantId,
  });
}

/**
 * Mints a fresh provider authorize URL with a server-signed state token
 * embedded. The popup launcher opens this URL; the user grants consent;
 * provider redirects back to /:provider/callback which postMessages the
 * opener and closes itself.
 *
 * 501 if the provider is `enabled: false` in the registry OR no concrete
 * adapter is wired yet (the LinkedIn stub returns 501 until PE-264 ships).
 */
export async function startProviderAuthorize(
  tenantId: string,
  provider: IntegrationProvider,
): Promise<AuthorizeUrlResponse> {
  return apiClient<AuthorizeUrlResponse>(`/recruit/integrations/${provider}/authorize`, {
    tenantId,
  });
}

/**
 * Revokes (best-effort) at the provider, clears local ciphertexts, marks
 * the row DISCONNECTED. Returns 204 on success, 404 if the tenant never
 * connected this provider.
 */
export async function disconnectProvider(
  tenantId: string,
  provider: IntegrationProvider,
): Promise<void> {
  await apiClient<void>(`/recruit/integrations/${provider}/disconnect`, {
    method: 'POST',
    tenantId,
  });
}

/**
 * Loads the persisted config for a connected provider. 404 when not
 * connected. The shape of `config` is provider-specific and matches the
 * Zod schema from `INTEGRATION_CONFIG_SCHEMAS[provider]`.
 */
export async function fetchProviderConfig(
  tenantId: string,
  provider: IntegrationProvider,
): Promise<ProviderConfigResponse> {
  return apiClient<ProviderConfigResponse>(`/recruit/integrations/${provider}/config`, {
    tenantId,
  });
}

/**
 * Updates the provider's config. Backend Zod-validates against the same
 * registry schema the UI uses for the form; this is defence-in-depth.
 */
export async function updateProviderConfig(
  tenantId: string,
  provider: IntegrationProvider,
  body: unknown,
): Promise<ProviderConfigResponse> {
  return apiClient<ProviderConfigResponse>(`/recruit/integrations/${provider}/config`, {
    method: 'PUT',
    body,
    tenantId,
  });
}
