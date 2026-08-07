'use client';

import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from '@/components/ui/chart';
import { useReportSummaryQuery } from '@/features/reports/hooks/use-reports';

const chartConfig: ChartConfig = {
  income: { label: 'Income', color: 'var(--chart-1)' },
  expenses: { label: 'Expenses', color: 'var(--chart-2)' }
};

export function IncomeExpenseChart() {
  const { data } = useReportSummaryQuery();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Income vs. expenses by month</CardTitle>
      </CardHeader>
      <CardContent>
        {data.monthly.length === 0 ? (
          <p className='text-sm text-muted-foreground'>No records yet.</p>
        ) : (
          <ChartContainer config={chartConfig}>
            <BarChart data={data.monthly}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey='month' tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey='income' fill='var(--color-income)' radius={4} />
              <Bar dataKey='expenses' fill='var(--color-expenses)' radius={4} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
