/**
 * PE-261 — Settings → Integrations header strip.
 *
 * 4 cards across: Connected count, Available count, Sync Errors count,
 * Last Sync timestamp. Matches the bolt.host prototype's hero strip.
 *
 * The icon tint follows the prototype palette — green / purple / red / blue.
 * Sync Errors goes grey when the count is zero (neutral state) and red
 * when there are errors that need attention.
 */

'use client';

import { AlertTriangle, Clock, Plug, Sparkles } from 'lucide-react';
import type { IntegrationsOverviewSummary } from '@payezy/contracts';

interface SummaryCardsProps {
  summary: IntegrationsOverviewSummary | null;
  loading?: boolean;
}

export default function SummaryCards({ summary, loading }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-4 gap-4 mb-6">
      <Card
        icon={Plug}
        label="Connected"
        value={loading ? '–' : String(summary?.connected ?? 0)}
        iconBg="bg-emerald-50"
        iconColor="text-emerald-600"
        accent="border-l-emerald-500"
      />
      <Card
        icon={Sparkles}
        label="Available"
        value={loading ? '–' : String(summary?.available ?? 0)}
        iconBg="bg-violet-50"
        iconColor="text-violet-600"
        accent="border-l-violet-500"
      />
      <Card
        icon={AlertTriangle}
        label="Sync Errors"
        value={loading ? '–' : String(summary?.syncErrors ?? 0)}
        iconBg={summary && summary.syncErrors > 0 ? 'bg-rose-50' : 'bg-slate-50'}
        iconColor={summary && summary.syncErrors > 0 ? 'text-rose-600' : 'text-slate-400'}
        accent={summary && summary.syncErrors > 0 ? 'border-l-rose-500' : 'border-l-slate-300'}
      />
      <Card
        icon={Clock}
        label="Last Sync"
        value={loading ? '–' : formatLastSync(summary?.lastSyncAt ?? null)}
        iconBg="bg-sky-50"
        iconColor="text-sky-600"
        accent="border-l-sky-500"
      />
    </div>
  );
}

interface CardProps {
  icon: React.ElementType;
  label: string;
  value: string;
  iconBg: string;
  iconColor: string;
  accent: string;
}

function Card({ icon: Icon, label, value, iconBg, iconColor, accent }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-100 border-l-4 ${accent} bg-white px-5 py-4 flex items-center gap-4`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg}`}>
        <Icon size={20} className={iconColor} />
      </div>
      <div className="flex flex-col">
        <span className="text-[24px] leading-none font-bold text-slate-900">{value}</span>
        <span className="text-[12px] text-slate-500 mt-1">{label}</span>
      </div>
    </div>
  );
}

// Local short-date formatter — "25 Feb", "Never", or "Today". Kept inline so
// this component has no cross-feature dependency.
function formatLastSync(iso: string | null): string {
  if (!iso) return 'Never';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Never';
  const now = new Date();
  if (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
    return 'Today';
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(d);
}
