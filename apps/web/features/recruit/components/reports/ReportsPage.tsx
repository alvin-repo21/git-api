'use client';

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@payezy/ui';
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const funnelData = [
  { month: 'Jan', applied: 120, screened: 80, interviewed: 40, offered: 12 },
  { month: 'Feb', applied: 95, screened: 60, interviewed: 35, offered: 10 },
  { month: 'Mar', applied: 140, screened: 90, interviewed: 50, offered: 18 },
  { month: 'Apr', applied: 110, screened: 75, interviewed: 38, offered: 15 },
  { month: 'May', applied: 160, screened: 100, interviewed: 55, offered: 22 },
  { month: 'Jun', applied: 130, screened: 85, interviewed: 45, offered: 17 },
];

const trendData = [
  { month: 'Jan', applications: 120, hires: 12 },
  { month: 'Feb', applications: 95, hires: 10 },
  { month: 'Mar', applications: 140, hires: 18 },
  { month: 'Apr', applications: 110, hires: 15 },
  { month: 'May', applications: 160, hires: 22 },
  { month: 'Jun', applications: 130, hires: 17 },
];

const sourceData = [
  { name: 'LinkedIn', value: 42 },
  { name: 'Indeed', value: 28 },
  { name: 'Referral', value: 18 },
  { name: 'Careers Page', value: 8 },
  { name: 'Other', value: 4 },
];

const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#3b82f6'];

const funnelConfig = {
  applied: { label: 'Applied', color: '#6366f1' },
  screened: { label: 'Screened', color: '#8b5cf6' },
  interviewed: { label: 'Interviewed', color: '#3b82f6' },
  offered: { label: 'Offered', color: '#10b981' },
} satisfies ChartConfig;

export function ReportsPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Reports</h1>
        <p className="text-sm text-muted">Recruitment analytics and insights</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6 shadow-card">
          <h2 className="text-lg font-semibold">Hiring Funnel</h2>
          <p className="mb-4 text-sm text-muted">Candidates at each stage by month</p>
          <ChartContainer config={funnelConfig} height={300}>
            <BarChart data={funnelData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="applied" fill="var(--color-applied)" radius={4} />
              <Bar dataKey="screened" fill="var(--color-screened)" radius={4} />
              <Bar dataKey="interviewed" fill="var(--color-interviewed)" radius={4} />
              <Bar dataKey="offered" fill="var(--color-offered)" radius={4} />
            </BarChart>
          </ChartContainer>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6 shadow-card">
          <h2 className="text-lg font-semibold">Application Sources</h2>
          <p className="mb-4 text-sm text-muted">Where candidates are coming from</p>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {sourceData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-border bg-surface p-6 shadow-card">
          <h2 className="text-lg font-semibold">Applications vs Hires</h2>
          <p className="mb-4 text-sm text-muted">Monthly trend over the last 6 months</p>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="applications" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="hires" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
