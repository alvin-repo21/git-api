'use client';

import * as React from 'react';
import * as RechartsPrimitive from 'recharts';
import { cn } from '../lib/utils';

// ── ChartConfig ───────────────────────────────────────────────────────────────
export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
    color?: string;
  };
};

// ── Context ───────────────────────────────────────────────────────────────────
type ChartContextValue = { config: ChartConfig };
const ChartContext = React.createContext<ChartContextValue | null>(null);

export function useChart(): ChartContextValue {
  const ctx = React.useContext(ChartContext);
  if (!ctx) throw new Error('useChart must be used inside <ChartContainer>');
  return ctx;
}

// ── ChartContainer ────────────────────────────────────────────────────────────
export const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & { config: ChartConfig; children: React.ReactNode }
>(({ id, className, children, config, ...props }, ref) => {
  const uniqueId = React.useId();
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, '')}`;

  const cssVars = Object.fromEntries(
    Object.entries(config)
      .filter(([, v]) => v.color)
      .map(([k, v]) => [`--color-${k}`, v.color]),
  );

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-chart={chartId}
        ref={ref}
        className={cn('flex aspect-video justify-center text-xs', className)}
        style={cssVars as React.CSSProperties}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer>{children as React.ReactElement}</RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
});
ChartContainer.displayName = 'ChartContainer';

// ── ChartTooltip ──────────────────────────────────────────────────────────────
export const ChartTooltip = RechartsPrimitive.Tooltip;

export const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    active?: boolean;
    payload?: Array<{ dataKey?: string; name?: string; value?: unknown; color?: string }>;
    label?: string;
    hideLabel?: boolean;
    hideIndicator?: boolean;
    indicator?: 'line' | 'dot' | 'dashed';
    labelKey?: string;
    nameKey?: string;
  }
>(
  (
    { active, payload, label, hideLabel = false, hideIndicator = false, indicator = 'dot', className, ...props },
    ref,
  ) => {
    if (!active || !payload?.length) return null;

    return (
      <div
        ref={ref}
        className={cn(
          'grid min-w-[8rem] gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl',
          className,
        )}
        {...props}
      >
        {!hideLabel && label && <p className="font-medium">{label}</p>}
        <div className="grid gap-1.5">
          {payload.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              {!hideIndicator && (
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: item.color }}
                />
              )}
              <span className="text-muted-foreground">{item.name ?? item.dataKey}</span>
              <span className="ml-auto font-mono font-medium tabular-nums">{String(item.value)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  },
);
ChartTooltipContent.displayName = 'ChartTooltipContent';

// ── ChartLegend ───────────────────────────────────────────────────────────────
export const ChartLegend = RechartsPrimitive.Legend;

export const ChartLegendContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    payload?: Array<{ value?: string; color?: string }>;
    hideIcon?: boolean;
    nameKey?: string;
  }
>(({ className, hideIcon = false, payload, ...props }, ref) => {
  if (!payload?.length) return null;

  return (
    <div ref={ref} className={cn('flex flex-wrap items-center justify-center gap-4', className)} {...props}>
      {payload.map((item, idx) => (
        <div key={idx} className="flex items-center gap-1.5">
          {!hideIcon && (
            <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ backgroundColor: item.color }} />
          )}
          <span>{item.value}</span>
        </div>
      ))}
    </div>
  );
});
ChartLegendContent.displayName = 'ChartLegendContent';
