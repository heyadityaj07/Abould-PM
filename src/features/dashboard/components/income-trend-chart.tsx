'use client';

import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig
} from '@/components/ui/chart';
import { useDashboardSummaryQuery } from '@/features/dashboard/hooks/use-dashboard';

const chartConfig: ChartConfig = {
  income: { label: 'Income', color: 'var(--chart-1)' },
  expenses: { label: 'Expenses', color: 'var(--chart-2)' }
};

export function IncomeTrendChart() {
  const { data } = useDashboardSummaryQuery();

  return (
    <Card className='lg:col-span-2'>
      <CardHeader>
        <CardTitle>Income vs. expenses</CardTitle>
        <CardDescription>Monthly trend across all recorded activity.</CardDescription>
      </CardHeader>
      <CardContent>
        {data.monthly.length === 0 ? (
          <p className='text-sm text-muted-foreground'>No income or expense records yet.</p>
        ) : (
          <ChartContainer config={chartConfig} className='aspect-auto h-[280px] w-full'>
            <AreaChart data={data.monthly} margin={{ left: 0, right: 12 }}>
              <defs>
                <linearGradient id='fillIncome' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='5%' stopColor='var(--color-income)' stopOpacity={0.4} />
                  <stop offset='95%' stopColor='var(--color-income)' stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id='fillExpenses' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='5%' stopColor='var(--color-expenses)' stopOpacity={0.4} />
                  <stop offset='95%' stopColor='var(--color-expenses)' stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis dataKey='month' tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip content={<ChartTooltipContent indicator='dot' />} />
              <Area
                dataKey='income'
                type='monotone'
                fill='url(#fillIncome)'
                stroke='var(--color-income)'
                strokeWidth={2}
              />
              <Area
                dataKey='expenses'
                type='monotone'
                fill='url(#fillExpenses)'
                stroke='var(--color-expenses)'
                strokeWidth={2}
              />
              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
