/**
 * DonutChart — ring chart for proportional data
 *
 * Used in: Reports → Sources tab (application source distribution)
 * Built on Recharts with PayEzy design tokens applied.
 * Component accepts data as props — contains no data fetching logic.
 *
 * Usage:
 *   <DonutChart
 *     data={[
 *       { label: 'LinkedIn', value: 48 },
 *       { label: 'Indeed',   value: 31 },
 *       { label: 'Referral', value: 21 },
 *     ]}
 *     colours={['#6366f1', '#8b5cf6', '#10b981']}
 *   />
 */

'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface DataPoint {
  label: string;
  value: number;
}

interface DonutChartProps {
  data: DataPoint[];
  /** Hex colour for each segment — must match data array length */
  colours?: string[];
  /** Inner radius as percentage of chart radius (creates the donut hole) */
  innerRadius?: number;
  outerRadius?: number;
  height?: number;
  className?: string;
}

const DEFAULT_COLOURS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#3b82f6', '#ef4444'];

export function DonutChart({
  data,
  colours = DEFAULT_COLOURS,
  innerRadius = 55,
  outerRadius = 80,
  height = 280,
  className,
}: DonutChartProps) {
  // Recharts expects { name, value } — rename our label field
  const chartData = data.map((d) => ({ name: d.label, value: d.value }));

  return (
    <div className={className} style={{ height }} onMouseDown={(e) => e.preventDefault()}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={3}
            dataKey="value"
          >
            {chartData.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={colours[index % colours.length]}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 13,
              borderRadius: 12,
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
            formatter={(value: number, name: string) => [`${value}%`, name]}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontFamily: 'Inter, sans-serif', fontSize: 13 }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
