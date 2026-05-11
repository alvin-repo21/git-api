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

import { useMemo, useState } from 'react';
import { Plug, Search } from 'lucide-react';
import { Input } from '@payezy/ui';
import type { IntegrationCategory, IntegrationProvider, ProviderListItem } from '@payezy/contracts';

import { useDisconnectIntegration } from '@/features/recruit/hooks/useDisconnectIntegration';
import { useIntegrationsOverview } from '@/features/recruit/hooks/useIntegrationsOverview';

import CategoryTabStrip, { type CategoryTab } from './CategoryTabStrip';
import ConfigureDrawer from './ConfigureDrawer';
import { visibleCategories } from './integration-feature-flags';
import ProviderCard from './ProviderCard';
import SummaryCards from './SummaryCards';

export default function SettingsIntegrations() {
  const overviewQuery = useIntegrationsOverview();
  const disconnectMutation = useDisconnectIntegration();
  const [activeTab, setActiveTab] = useState<CategoryTab>('ALL');
  const [search, setSearch] = useState('');
  const [configuringKey, setConfiguringKey] = useState<IntegrationProvider | null>(null);

  // Permission gating lands in the next commit. For now we render with full
  // manage rights for any authenticated user; useIntegrationsOverview's
  // `retry: false` on 403 still keeps the failure state clean.
  const canManage = true;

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

  // OAuth popup wiring lands in the next commit (commit #6).
  function handleConnect(_key: IntegrationProvider): void {
    // no-op until commit #6 wires useOAuthPopup
  }
  function handleConfigure(key: IntegrationProvider): void {
    setConfiguringKey(key);
  }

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
      <Header />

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
            <ProviderCard
              key={p.key}
              item={p}
              canManage={canManage}
              busy={disconnectMutation.isPending}
              onConnect={() => handleConnect(p.key)}
              onConfigure={() => handleConfigure(p.key)}
              onDisconnect={() => disconnectMutation.mutate(p.key)}
            />
          ))}
        </div>
      )}

      {configuringKey && (
        <ConfigureDrawer providerKey={configuringKey} onClose={() => setConfiguringKey(null)} />
      )}
    </div>
  );
}

function Header() {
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
