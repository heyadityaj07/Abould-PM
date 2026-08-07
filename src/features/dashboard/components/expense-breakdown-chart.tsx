'use client';

import * as React from 'react';
import { Pie, PieChart, Cell } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from '@/components/ui/chart';
import { formatCurrency } from '@/lib/format';
import { useDashboardSummaryQuery } from '@/features/dashboard/hooks/use-dashboard';

const SLICE_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)'
];

export function ExpenseBreakdownChart() {
  const { data } = useDashboardSummaryQuery();

  const chartData = data.expenseByCategory.map((entry, index) => ({
    ...entry,
    fill: SLICE_COLORS[index % SLICE_COLORS.length]
  }));

  const chartConfig: ChartConfig = React.useMemo(() => {
    return data.expenseByCategory.reduce((config, entry, index) => {
      config[entry.category] = {
        label: entry.category,
        color: SLICE_COLORS[index % SLICE_COLORS.length]
      };
      return config;
    }, {} as ChartConfig);
  }, [data.expenseByCategory]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Expenses by category</CardTitle>
        <CardDescription>Where the money's going.</CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <p className='text-sm text-muted-foreground'>No expenses recorded yet.</p>
        ) : (
          <ChartContainer config={chartConfig} className='mx-auto aspect-square h-[280px]'>
            <PieChart>
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => formatCurrency(Number(value))}
                    hideLabel
                  />
                }
              />
              <Pie
                data={chartData}
                dataKey='amount'
                nameKey='category'
                innerRadius={60}
                strokeWidth={4}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.category} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
