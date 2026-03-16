/**
 * RecruitDashboard — top-level assembler for /recruit/dashboard
 *
 * Renders two-column layout:
 *   Left:  PersonalGreeting → KpiRow → HiringPipelineFunnel → ActiveJobsTable
 *   Right: TodaySchedule → YourActions → RecentApplicants → StartingSoon
 *
 * Contains no logic of its own — imports and positions widgets.
 * TODO: Replace placeholder with full implementation.
 */

export function RecruitDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
      <p className="text-muted">RecruitDashboard — implementation coming soon.</p>
    </div>
  );
}
