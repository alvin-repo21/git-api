'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@payezy/ui'
import type { ChartConfig } from '@payezy/ui'


const chartConfig = {
  desktop: {
    label: 'Desktop',
    color: 'var(--color-primary)',
  },
  mobile: {
    label: 'Mobile',
    color: 'var(--color-secondary)',
  },
} satisfies ChartConfig

const chartData = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: 305, mobile: 200 },
]

export default function CompactKPIRow() {
  return (
    <div className="grid grid-cols-3 gap-4 mb-6">

      {/* Active Jobs */}
      <div className="bg-white dark:bg-gray-800 rounded-[25px] overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.08)] dark:shadow-[0_0_20px_rgba(0,0,0,0.6)]">
        <div className="h-0.5 w-full bg-gradient-to-l from-[#b2b1f1] to-[#1D4ED8]" />
        <div className="p-5 pb-0">
          <div className="grid grid-cols-2">
            <div className="flex items-start gap-2">
              <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                {/* <Briefcase size={16} className="text-blue-700" /> */}
              </div>
              <div className="flex-1">
                <p className="text-[22px] font-black text-gray-900 leading-none">3</p>
                <p className="text-[11px] font-semibold text-gray-500 mt-0.5">Active Jobs</p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] text-green-700 bg-green-200/50 mt-1 font-semibold">
                {/* <TrendingUp size={11} /> +2 this month */}
              </span>
            </div>
          </div>
        </div>
        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <BarChart data={chartData}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
        <ChartTooltip content={<ChartTooltipContent />} />
      </BarChart>
    </ChartContainer>
      </div>

      {/* Total Applicants */}
      {/* <div className="bg-white dark:bg-gray-800 rounded-[25px] overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.08)] dark:shadow-[0_0_20px_rgba(0,0,0,0.6)]">
        <div className="h-0.5 w-full bg-gradient-to-l from-[#86d1e6] to-[#0f8bad]" />
        <div className="p-5 pb-0">
          <div className="grid grid-cols-2">
            <div className="flex items-start gap-2">
              <div className="w-9 h-9 rounded-full bg-teal-100/50 flex items-center justify-center mb-3">
                <Users size={15} className="text-teal-600" />
              </div>
              <div className="flex-1">
                <p className="text-[22px] font-black text-gray-900 leading-none">76</p>
                <p className="text-[11px] font-semibold text-gray-500 mt-0.5">Total Applicants</p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] text-green-700 bg-green-200/50 mt-1 font-semibold">
                <TrendingUp size={11} /> +2 this week
              </span>
            </div>
          </div>
        </div>
        <ChartContainer config={chartConfig} className="h-[30px] w-full">
          <AreaChart data={chartData} margin={{ left: 0, right: 0 }}>
            <CartesianGrid vertical={false} />
            <Area dataKey="mobile" type="natural" fill="var(--color-mobile)" fillOpacity={0.1} stroke="var(--color-mobile)" strokeWidth={2} />
          </AreaChart>
        </ChartContainer>
      </div>

    */}

    </div>
  );
}