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
  CredentialsConnectResponse,
  IntegrationEventDirection,
  IntegrationEventStatus,
  IntegrationEventsListResponse,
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

/**
 * Connects a credentials-flow provider (PE-279) by pasting a per-tenant secret
 * bag. The plaintext is sent over TLS, encrypted server-side into the vault,
 * and never echoed back. Returns 400 (CREDENTIALS_INVALID) on bad credentials,
 * 409 if already connected, 501 for an OAuth/not-wired provider.
 */
export async function connectProviderCredentials(
  tenantId: string,
  provider: IntegrationProvider,
  credentials: Record<string, string>,
): Promise<CredentialsConnectResponse> {
  return apiClient<CredentialsConnectResponse>(`/recruit/integrations/${provider}/credentials`, {
    method: 'POST',
    body: { credentials },
    tenantId,
  });
}

/**
 * Filters for the admin debug events list (PE-262). All fields optional;
 * undefined values are dropped from the query string. `limit` is clamped
 * backend-side to [1, 100]; `offset` to >= 0.
 */
export interface FetchIntegrationEventsParams {
  tenantIntegrationId?: string;
  provider?: IntegrationProvider;
  direction?: IntegrationEventDirection;
  status?: IntegrationEventStatus;
  limit?: number;
  offset?: number;
}

/**
 * Lists `integration_events` rows for the active tenant, paginated. Admin-
 * gated server-side via `recruit:integrations:manage` (manager has read-only
 * and gets a 403). Response payloads are omitted from list rows — the
 * drawer pulls them from the same row's `requestPayload` / `responsePayload`
 * jsonb (already on `IntegrationEventListItem` once we hydrate it).
 */
export async function fetchIntegrationEvents(
  tenantId: string,
  params: FetchIntegrationEventsParams = {},
): Promise<IntegrationEventsListResponse> {
  const qs = new URLSearchParams();
  if (params.tenantIntegrationId) qs.set('integrationId', params.tenantIntegrationId);
  if (params.provider) qs.set('provider', params.provider);
  if (params.direction) qs.set('direction', params.direction);
  if (params.status) qs.set('status', params.status);
  if (params.limit !== undefined) qs.set('limit', String(params.limit));
  if (params.offset !== undefined) qs.set('offset', String(params.offset));

  const suffix = qs.toString();
  return apiClient<IntegrationEventsListResponse>(
    `/recruit/integrations/events${suffix ? `?${suffix}` : ''}`,
    { tenantId },
  );
}
