import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import CompactKPIRow from '../CompactKPIRow';

// recharts ResponsiveContainer requires a real DOM with layout — stub it out
vi.mock('recharts', () => ({
  AreaChart: ({ children }: { children: React.ReactNode }) => <svg>{children}</svg>,
  Area: () => null,
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  defs: () => null,
  linearGradient: () => null,
  stop: () => null,
}));

const BASE_KPIS = {
  active_jobs: { value: 8, delta_this_month: 2, sparkline: [1, 2, 3, 4, 5] },
  total_applicants: { value: 47, new_this_week: 12, sparkline: [10, 20, 30, 40, 47] },
  avg_time_to_hire_days: { value: 18, delta_vs_last_month: -3, sparkline: [25, 22, 20, 19, 18] },
};

describe('CompactKPIRow', () => {
  describe('loading / empty states', () => {
    it('renders 3 skeleton cards when loading=true', () => {
      const { container } = render(<CompactKPIRow kpis={null} loading={true} />);
      const skeletons = container.querySelectorAll('.animate-pulse');
      expect(skeletons).toHaveLength(3);
    });

    it('renders 3 skeleton cards when kpis=null and not loading', () => {
      const { container } = render(<CompactKPIRow kpis={null} loading={false} />);
      const skeletons = container.querySelectorAll('.animate-pulse');
      expect(skeletons).toHaveLength(3);
    });
  });

  describe('card labels and values', () => {
    it('renders all three card labels', () => {
      render(<CompactKPIRow kpis={BASE_KPIS} loading={false} />);
      expect(screen.getByText('Active Jobs')).toBeInTheDocument();
      expect(screen.getByText('Total Applicants')).toBeInTheDocument();
      expect(screen.getByText('Avg. Time to Hire')).toBeInTheDocument();
    });

    it('renders Active Jobs value', () => {
      render(<CompactKPIRow kpis={BASE_KPIS} loading={false} />);
      expect(screen.getByText('8')).toBeInTheDocument();
    });

    it('renders Total Applicants value', () => {
      render(<CompactKPIRow kpis={BASE_KPIS} loading={false} />);
      expect(screen.getByText('47')).toBeInTheDocument();
    });

    it('renders Avg. Time to Hire value with "d" suffix', () => {
      render(<CompactKPIRow kpis={BASE_KPIS} loading={false} />);
      expect(screen.getByText(/18d/)).toBeInTheDocument();
    });
  });

  describe('trend labels', () => {
    it('shows "+2 this month" for positive job delta', () => {
      render(<CompactKPIRow kpis={BASE_KPIS} loading={false} />);
      expect(screen.getByText('+2 this month')).toBeInTheDocument();
    });

    it('shows "-1 this month" for negative job delta', () => {
      const kpis = { ...BASE_KPIS, active_jobs: { ...BASE_KPIS.active_jobs, delta_this_month: -1 } };
      render(<CompactKPIRow kpis={kpis} loading={false} />);
      expect(screen.getByText('-1 this month')).toBeInTheDocument();
    });

    it('shows "+12 this week" for new applicants', () => {
      render(<CompactKPIRow kpis={BASE_KPIS} loading={false} />);
      expect(screen.getByText('+12 this week')).toBeInTheDocument();
    });

    it('shows "-3d vs last month" for negative time-to-hire delta', () => {
      render(<CompactKPIRow kpis={BASE_KPIS} loading={false} />);
      expect(screen.getByText('-3d vs last month')).toBeInTheDocument();
    });

    it('shows "+2d vs last month" for positive time-to-hire delta', () => {
      const kpis = { ...BASE_KPIS, avg_time_to_hire_days: { ...BASE_KPIS.avg_time_to_hire_days, delta_vs_last_month: 2 } };
      render(<CompactKPIRow kpis={kpis} loading={false} />);
      expect(screen.getByText('+2d vs last month')).toBeInTheDocument();
    });
  });

  describe('trend direction logic', () => {
    function getBadgeBg(text: string) {
      // getByText may return a text node or the badge div itself;
      // walk up until we find the element with an inline background style
      let el: HTMLElement | null = screen.getByText(text);
      while (el && !el.style?.background) el = el.parentElement;
      return el?.style.background ?? '';
    }

    it('positive job delta shows green (good) trend badge', () => {
      render(<CompactKPIRow kpis={BASE_KPIS} loading={false} />);
      expect(getBadgeBg('+2 this month')).toBe('rgb(240, 253, 244)');
    });

    it('negative job delta shows red (bad) trend badge', () => {
      const kpis = { ...BASE_KPIS, active_jobs: { ...BASE_KPIS.active_jobs, delta_this_month: -3 } };
      render(<CompactKPIRow kpis={kpis} loading={false} />);
      expect(getBadgeBg('-3 this month')).toBe('rgb(254, 242, 242)');
    });

    it('zero job delta is treated as good (green badge)', () => {
      const kpis = { ...BASE_KPIS, active_jobs: { ...BASE_KPIS.active_jobs, delta_this_month: 0 } };
      render(<CompactKPIRow kpis={kpis} loading={false} />);
      expect(getBadgeBg('+0 this month')).toBe('rgb(240, 253, 244)');
    });

    it('negative time-to-hire delta (improvement) shows green badge', () => {
      render(<CompactKPIRow kpis={BASE_KPIS} loading={false} />);
      expect(getBadgeBg('-3d vs last month')).toBe('rgb(240, 253, 244)');
    });

    it('positive time-to-hire delta (regression) shows red badge', () => {
      const kpis = { ...BASE_KPIS, avg_time_to_hire_days: { ...BASE_KPIS.avg_time_to_hire_days, delta_vs_last_month: 5 } };
      render(<CompactKPIRow kpis={kpis} loading={false} />);
      expect(getBadgeBg('+5d vs last month')).toBe('rgb(254, 242, 242)');
    });
  });
});
