/**
 * PE-261 — Settings → Integrations page.
 *
 * Composition:
 *   - Header (icon + title + description)
 *   - SummaryCards (Connected / Available / Sync Errors / Last Sync)
 *   - CategoryTabStrip + SearchInput
 *   - Provider card grid (placeholder list in this commit; ProviderCard lands
 *     in the next commit. The shell is shippable on its own — counts render,
 *     tabs filter, search works.)
 *
 * Permission gating lives in the next commit. For now the page renders for
 * any authenticated user; useIntegrationsOverview's `retry: false` on 403
 * means roles without `recruit:integrations:read` see the error state
 * gracefully instead of an infinite retry storm.
 */

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Activity, ArrowLeft, Plug, Search } from 'lucide-react';
import { useQueryState } from 'nuqs';
import { Input } from '@payezy/ui';
import {
  INTEGRATION_PROVIDER_REGISTRY,
  type IntegrationCategory,
  type IntegrationProvider,
  type ProviderListItem,
} from '@payezy/contracts';

import { useDisconnectIntegration } from '@/features/recruit/hooks/useDisconnectIntegration';
import { useIntegrationsOverview } from '@/features/recruit/hooks/useIntegrationsOverview';
import { useStartAuthorize } from '@/features/recruit/hooks/useStartAuthorize';
import { useAuthStore } from '@/features/recruit/stores/authStore';
import { useUiStore } from '@/features/recruit/stores/uiStore';

import CategoryTabStrip, { type CategoryTab } from './CategoryTabStrip';
import ConfigureDrawer from './ConfigureDrawer';
import CredentialsConnectDrawer from './CredentialsConnectDrawer';
import { visibleCategories } from './integration-feature-flags';
import { hasIntegrationsManage, hasIntegrationsRead } from './permissions';
import ProviderCard from './ProviderCard';
import { safeReturnTo } from './returnTo';
import SummaryCards from './SummaryCards';
import { useOAuthPopup } from './useOAuthPopup';

export default function SettingsIntegrations() {
  const role = useAuthStore((s) => s.activeRole?.role ?? null);
  const isCompanyAdmin = useAuthStore((s) => s.isCompanyAdmin);
  const canRead = hasIntegrationsRead(role, isCompanyAdmin);
  const canManage = hasIntegrationsManage(role, isCompanyAdmin);
  const addToast = useUiStore((s) => s.addToast);

  // PE-366 — when the job wizard sends the user here to connect LinkedIn it
  // carries a `returnTo` so we can offer a way back to the in-progress job.
  // Guarded against open-redirect (only same-origin recruit paths).
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get('returnTo'));

  // Short-circuit before we issue the overview query for users who can't
  // read — saves a guaranteed-403 round trip. The hook itself also refuses
  // to retry on 403 as belt-and-braces.
  if (!canRead) {
    return (
      <>
        {returnTo && <BackToJobBanner returnTo={returnTo} />}
        <NoPermissionState />
      </>
    );
  }

  return (
    <>
      {returnTo && <BackToJobBanner returnTo={returnTo} />}
      <SettingsIntegrationsAuthorized
        canManage={canManage}
        addToast={addToast}
        returnTo={returnTo}
      />
    </>
  );
}

// PE-366 — "← Back to job posting" link shown when the user arrived from the
// job wizard's Connect-LinkedIn flow. Rendered in both the permitted and
// no-permission states so a recruiter (who cannot connect) can still return
// to their saved draft.
function BackToJobBanner({ returnTo }: { returnTo: string }) {
  return (
    <Link
      href={returnTo}
      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-indigo-600 hover:text-indigo-700 mb-4"
    >
      <ArrowLeft size={14} />
      Back to job posting
    </Link>
  );
}

interface HeaderProps {
  /** Render the admin-only Activity link on the right side of the header. */
  showActivityLink?: boolean;
}

interface AuthorizedProps {
  canManage: boolean;
  addToast: (toast: { type: 'success' | 'error' | 'info'; title: string; description?: string }) => void;
  /** PE-366 — guarded job URL to return to after connecting (null when absent). */
  returnTo: string | null;
}

function SettingsIntegrationsAuthorized({ canManage, addToast, returnTo }: AuthorizedProps) {
  const overviewQuery = useIntegrationsOverview();
  const disconnectMutation = useDisconnectIntegration();
  const authorizeMutation = useStartAuthorize();
  const openPopup = useOAuthPopup();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<CategoryTab>('ALL');
  const [search, setSearch] = useState('');
  const [configuringKey, setConfiguringKey] = useState<IntegrationProvider | null>(null);
  // PE-279 — credentials-paste connect drawer target (separate from the OAuth flow).
  const [connectingCredentialsKey, setConnectingCredentialsKey] =
    useState<IntegrationProvider | null>(null);

  // PE-264 — deep link from the job wizard's "Connect LinkedIn to enable"
  // CTA (PublishingStep → LinkedInBoardRow). When the URL carries
  // `?provider=LINKEDIN`, switch to that provider's category tab, scroll
  // the card into view, briefly ring-highlight it, and clear the param
  // so a refresh doesn't re-trigger the animation.
  const [providerParam, setProviderParam] = useQueryState('provider');
  const providerRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const categories = useMemo(() => visibleCategories(), []);

  const { counts, allProviders } = useMemo(() => {
    const overview = overviewQuery.data;
    const localCounts: Partial<Record<IntegrationCategory, number>> = {};
    const flat: ProviderListItem[] = [];
    if (!overview) return { counts: localCounts, allProviders: flat };
    for (const cat of categories) {
      const list = overview.byCategory[cat] ?? [];
      localCounts[cat] = list.length;
      flat.push(...list);
    }
    return { counts: localCounts, allProviders: flat };
  }, [overviewQuery.data, categories]);

  function handleConfigure(key: IntegrationProvider): void {
    setConfiguringKey(key);
  }

  async function handleConnect(key: IntegrationProvider): Promise<void> {
    // PE-279 — credentials-paste providers connect via a form drawer, not the
    // OAuth authorize popup. Branch before touching authorize/popup. (Covers
    // both CONNECT and RECONNECT — ProviderCard routes both to onConnect.)
    if (INTEGRATION_PROVIDER_REGISTRY[key].authFlow === 'credentials') {
      setConnectingCredentialsKey(key);
      return;
    }
    try {
      const { url } = await authorizeMutation.mutateAsync(key);
      const result = await openPopup(url);
      if (result.status === 'CONNECTED') {
        addToast({ type: 'success', title: `Connected to ${key}` });
        await overviewQuery.refetch();
        // PE-366 — if we arrived from the job wizard, return there.
        if (returnTo) router.push(returnTo);
      } else {
        addToast({
          type: 'error',
          title: `Could not connect to ${key}`,
          description: result.error ?? 'Authorization did not complete.',
        });
      }
    } catch (err) {
      const status = (err as { statusCode?: number })?.statusCode;
      const message =
        status === 501
          ? `${key} isn't available in this build yet — coming soon.`
          : (err as { message?: string })?.message ?? 'Could not open the authorization popup.';
      addToast({
        type: status === 501 ? 'info' : 'error',
        title: status === 501 ? `${key} not yet available` : `Could not connect to ${key}`,
        description: message,
      });
    }
  }

  // PE-264 — once the overview data is loaded and a `?provider=…` param is
  // present, scroll the matching card into view + ring-highlight it for ~2s.
  // Switching the activeTab before the scroll guarantees the card is in the
  // current grid (the user may have landed on tab=ALL where it's already
  // visible — switching is a no-op in that case).
  useEffect(() => {
    if (!providerParam) return;
    const overview = overviewQuery.data;
    if (!overview) return;
    const match = allProviders.find((p) => p.key === providerParam);
    if (!match) {
      // Unknown provider key in the URL — clear the param silently.
      void setProviderParam(null);
      return;
    }
    setActiveTab(match.category);
    setSearch('');

    // Defer the scroll/highlight until the grid renders with the new tab.
    const t = setTimeout(() => {
      const target = providerRefs.current.get(match.key);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const ringClasses = ['ring-2', 'ring-primary', 'ring-offset-2', 'rounded-2xl'];
        target.classList.add(...ringClasses);
        window.setTimeout(() => target.classList.remove(...ringClasses), 2500);
      }
      void setProviderParam(null);
    }, 50);
    return () => clearTimeout(t);
  }, [providerParam, overviewQuery.data, allProviders, setProviderParam]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allProviders.filter((p) => {
      if (activeTab !== 'ALL' && p.category !== activeTab) return false;
      if (!q) return true;
      return (
        p.displayName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.key.toLowerCase().includes(q)
      );
    });
  }, [allProviders, activeTab, search]);

  return (
    <div>
      <Header showActivityLink={canManage} />

      <SummaryCards
        summary={overviewQuery.data?.summary ?? null}
        loading={overviewQuery.isLoading}
      />

      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <CategoryTabStrip
          categories={categories}
          counts={counts}
          active={activeTab}
          onChange={setActiveTab}
        />
        <SearchBar value={search} onChange={setSearch} />
      </div>

      {overviewQuery.isLoading && <LoadingState />}
      {overviewQuery.isError && <ErrorState error={overviewQuery.error} />}
      {overviewQuery.isSuccess && filtered.length === 0 && <EmptyState search={search} />}
      {overviewQuery.isSuccess && filtered.length > 0 && (
        <div className="grid grid-cols-3 gap-3" data-testid="provider-grid">
          {filtered.map((p) => (
            // PE-264 — wrapping div carries the ref so the deep-link effect
            // can scroll/highlight the card without coupling the ProviderCard
            // component to URL state.
            <div
              key={p.key}
              ref={(el) => {
                if (el) providerRefs.current.set(p.key, el);
                else providerRefs.current.delete(p.key);
              }}
              data-provider-key={p.key}
              className="transition-shadow"
            >
              <ProviderCard
                item={p}
                canManage={canManage}
                busy={disconnectMutation.isPending}
                // PE-287: a derived provider (Google Meet) shares its source's
                // OAuth grant — Connect routes to the source provider's flow.
                onConnect={() => handleConnect(p.derivedFrom ?? p.key)}
                onConfigure={() => handleConfigure(p.key)}
                onDisconnect={() => disconnectMutation.mutate(p.key)}
              />
            </div>
          ))}
        </div>
      )}

      {configuringKey && (
        <ConfigureDrawer providerKey={configuringKey} onClose={() => setConfiguringKey(null)} />
      )}

      {connectingCredentialsKey && (
        <CredentialsConnectDrawer
          providerKey={connectingCredentialsKey}
          onClose={() => setConnectingCredentialsKey(null)}
        />
      )}
    </div>
  );
}

function Header({ showActivityLink = false }: HeaderProps) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-600">
          <Plug size={20} />
        </div>
        <div>
          <h2 className="text-[20px] font-black text-slate-900">Integrations</h2>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Connect PayEzy Recruit with your existing tools and platforms
          </p>
        </div>
      </div>
      {showActivityLink && (
        <Link
          href="/recruit/settings/integrations/events"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-indigo-600 hover:text-indigo-700 px-3 py-1.5 rounded-md hover:bg-indigo-50"
        >
          <Activity size={14} />
          Activity
        </Link>
      )}
    </div>
  );
}

interface SearchBarProps {
  value: string;
  onChange: (next: string) => void;
}

function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative">
      <Search
        size={13}
        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
      />
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search integrations…"
        className="h-9 w-60 pl-8 pr-3 rounded-xl text-[13px]"
      />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid grid-cols-3 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-slate-100 bg-white p-5 h-40 animate-pulse"
        />
      ))}
    </div>
  );
}

interface ErrorStateProps {
  error: unknown;
}

function ErrorState({ error }: ErrorStateProps) {
  const code = (error as { statusCode?: number })?.statusCode;
  const message =
    code === 403
      ? "You don't have permission to view integrations. Ask an admin to grant access."
      : 'Could not load integrations. Please try again.';
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <p className="text-[13px] font-medium text-slate-600">{message}</p>
    </div>
  );
}

function NoPermissionState() {
  return (
    <div>
      <Header />
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
        <Plug size={28} className="mx-auto mb-2 text-slate-300" />
        <p className="text-[14px] font-semibold text-slate-700">
          You don&apos;t have permission to view integrations
        </p>
        <p className="text-[12px] text-slate-500 mt-1">
          Ask an admin or manager in your workspace for access.
        </p>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  search: string;
}

function EmptyState({ search }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <Plug size={28} className="mx-auto mb-2 text-slate-300" />
      <p className="text-[13px] font-medium text-slate-500">No integrations match your filters</p>
      {search && (
        <p className="text-[12px] text-slate-400 mt-0.5">
          Try clearing the search or selecting a different category.
        </p>
      )}
    </div>
  );
}
