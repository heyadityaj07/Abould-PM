'use client';

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/format';
import { useReportSummaryQuery } from '@/features/reports/hooks/use-reports';

export function ReportSummaryCards() {
  const { data } = useReportSummaryQuery();

  return (
    <div className='grid gap-4 sm:grid-cols-3'>
      <Card>
        <CardHeader>
          <CardDescription>Total income</CardDescription>
          <CardTitle className='text-2xl'>{formatCurrency(data.totalIncome)}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>Total expenses</CardDescription>
          <CardTitle className='text-2xl'>{formatCurrency(data.totalExpenses)}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>Net profit</CardDescription>
          <CardTitle className='text-2xl'>{formatCurrency(data.netProfit)}</CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}
