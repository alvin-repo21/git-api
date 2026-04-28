import { OverviewMetricCards } from './OverviewMetricCards';
import { ApplicationsOverTime } from './ApplicationsOverTime';
import { PipelineSnapshot } from './PipelineSnapshot';
import { TopSources } from './TopSources';

export function ReportsOverview() {
  return (
    <div className="space-y-4 pt-4">
      <OverviewMetricCards />
      <ApplicationsOverTime />
      <div className="grid gap-4" style={{ gridTemplateColumns: '55fr 45fr' }}>
        <PipelineSnapshot />
        <TopSources />
      </div>
    </div>
  );
}
