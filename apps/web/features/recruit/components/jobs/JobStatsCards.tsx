'use client';

import { Briefcase, FileEdit, Users, Clock } from 'lucide-react';

const cards = [
  {
    key: 'active',
    label: 'Active Jobs',
    icon: Briefcase,
    g1: '#3B82F6',
    g2: '#1D4ED8',
    accent: '#2563EB',
  },
  {
    key: 'draft',
    label: 'Draft Jobs',
    icon: FileEdit,
    g1: '#9CA3AF',
    g2: '#6B7280',
    accent: '#6B7280',
  },
  {
    key: 'applicants',
    label: 'Total Applicants',
    icon: Users,
    g1: '#10B981',
    g2: '#059669',
    accent: '#059669',
  },
  {
    key: 'avgDays',
    label: 'Avg Days Open',
    icon: Clock,
    g1: '#F59E0B',
    g2: '#D97706',
    accent: '#D97706',
  },
];

interface JobStatsCardsProps {
  stats: Record<string, number | null>;
  isLoading?: boolean;
}

export default function JobStatsCards({ stats, isLoading = false }: JobStatsCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((c, i) => {
        const Icon = c.icon;
        const value = stats[c.key];
        return (
          <div
            key={c.key}
            className="rounded-modal p-5 relative overflow-hidden bg-white"
            style={{
              borderBottom: `3px solid ${c.accent}`,
              animation: `pipelineFadeUp 0.4s ease both`,
              animationDelay: `${i * 60}ms`,
            }}
          >
            <div className="flex items-start justify-between">
              <div>
                {isLoading ? (
                  <div
                    className="h-8 w-12 rounded"
                    style={{ animation: 'shimmer 1.5s infinite', background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)', backgroundSize: '200% 100%' }}
                  />
                ) : (
                  <div className="text-[28px] font-black text-gray-900 leading-none">
                    {value}
                  </div>
                )}
                <div className="text-[12px] font-semibold text-gray-400 mt-1">{c.label}</div>
              </div>
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: `linear-gradient(135deg, ${c.g1}, ${c.g2})` }}
              >
                <Icon size={18} color="white" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
