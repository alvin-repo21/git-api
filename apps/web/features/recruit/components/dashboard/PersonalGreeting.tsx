'use client';
import { useMemo } from 'react';
import { useQueryState, parseAsStringLiteral } from 'nuqs';
import type { EmploymentTypeFilter } from '@payezy/contracts';
import CompactKPIRow from './CompactKPIRow';
import HiringPipeline from './HiringPipeline';
import ActiveJobsTable from './ActiveJobsTable';
import TodaySchedule from './TodaySchedule';
import YourActions from './YourActions';
import RecentApplicants from './RecentApplicants';
import { DashboardEmploymentFilter } from './DashboardEmploymentFilter';
import { useDashboard } from '../../hooks/useDashboard';
import { useDashboardViewStore } from '../../stores/dashboardViewStore';
import { useDashboardTeamMembersRef } from '../../hooks/useDashboardTeamMembersRef';
import { useAbility } from '../../hooks/useAbility';
import { useSortedColleagues, colleagueLabel } from '../../hooks/useSortedColleagues';

const EMPLOYMENT_VALUES = ['all', 'perm', 'temp'] as const;

function timeGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export function PersonalGreeting() {
  // PE-304: employment filter — URL-persisted via nuqs (?type=), default 'all'.
  const [employmentFilter, setEmploymentFilter] = useQueryState(
    'employmentType',
    parseAsStringLiteral(EMPLOYMENT_VALUES).withDefault('all'),
  );

  const { data, isLoading: loading, isFetching, error } = useDashboard({ employmentFilter });
  const { scope, viewingUserId, viewingUserName, setView } = useDashboardViewStore();
  const { data: refMembers } = useDashboardTeamMembersRef();
  // PE-303 follow-up: shared hooks (also used by Navbar).
  const ability = useAbility();
  const canViewTeam = ability.can('view_team', 'Dashboard');
  const sortedColleagues = useSortedColleagues();

  // Resolve the current viewer label for the "Viewing: X" badge.
  // Falls back to refMembers lookup if viewingUserName is missing (race
  // condition during refetch) so the pill never goes blank.
  const viewingLabel = useMemo(() => {
    if (scope === 'team') return 'All Team';
    if (!viewingUserId) return null;
    if (viewingUserName) return viewingUserName;
    const match = refMembers?.find((m) => m.id === viewingUserId);
    return match?.fullName ?? match?.email ?? null;
  }, [scope, viewingUserId, viewingUserName, refMembers]);

  function handleFilterChange(value: EmploymentTypeFilter) {
    void setEmploymentFilter(value === 'all' ? null : value);
  }

  return (
    <>
      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl text-[13px] font-medium text-red-700 bg-red-50 border border-red-200">
          Failed to load dashboard data. Please refresh the page.
        </div>
      )}
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold text-gray-900 leading-tight">
            {data ? `${timeGreeting()}, ${data.greeting.first_name}` : timeGreeting()}
          </h1>
          <p className="text-[14px] text-gray-500 mt-1">
            {data
              ? viewingLabel
                ? `Viewing dashboard for: ${viewingLabel}`
                : `You have ${data.greeting.attention_count} items that need your attention.`
              : 'Loading your dashboard…'}
          </p>
          {/* "Viewing: X" pill — shown when not viewing own data */}
          {viewingLabel && (
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-3 py-1 text-[12px] font-semibold text-primary">
              Viewing: {viewingLabel}
              <button
                type="button"
                aria-label="Back to my dashboard"
                onClick={() => setView('me')}
                className="ml-0.5 rounded-full hover:bg-primary/15 transition-colors px-0.5"
              >
                ×
              </button>
            </span>
          )}
        </div>

        {/* PE-304: employment type filter — right-aligned on all screen sizes */}
        <div className="self-end md:self-auto md:shrink-0">
          <DashboardEmploymentFilter value={employmentFilter} onChange={handleFilterChange} />
        </div>
      </div>

      {/* PE-303: Mobile segmented control — shown below md breakpoint when
          user has DASHBOARD_VIEW_TEAM. Gated on refMembers so it stays hidden
          until the colleague list loads (matches Navbar dropdown gate). */}
      {canViewTeam && refMembers && (
        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 md:hidden">
          <button
            type="button"
            onClick={() => setView('me')}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors ${
              scope === 'me' && !viewingUserId
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Me
          </button>
          {sortedColleagues.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setView('me', m.id, m.fullName ?? undefined)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                viewingUserId === m.id
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {colleagueLabel(m)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setView('team')}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors ${
              scope === 'team'
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All Team
          </button>
        </div>
      )}

      <div className={`mt-5 transition-opacity${isFetching ? ' opacity-70' : ''}`}>
        <CompactKPIRow kpis={data?.kpis ?? null} loading={loading} />
      </div>
      <div className={`mt-6 grid gap-6 transition-opacity${isFetching ? ' opacity-70' : ''}`} style={{ gridTemplateColumns: '1fr 400px' }}>
        <div className="space-y-6 min-w-0">
          <TodaySchedule todayInterviews={data?.todays_schedule ?? []} loading={loading} />
          <HiringPipeline pipeline={data?.pipeline ?? []} loading={loading} />
          <ActiveJobsTable jobs={data?.active_jobs ?? []} loading={loading} />
        </div>
        <div className="space-y-5 w-100 shrink-0">
          <YourActions actions={data?.your_actions ?? []} loading={loading} />
          <RecentApplicants applicants={data?.recent_applicants ?? []} loading={loading} />
        </div>
      </div>
    </>
  );
}
