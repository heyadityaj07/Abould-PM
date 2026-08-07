'use client';

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/format';
import { useDashboardSummaryQuery } from '@/features/dashboard/hooks/use-dashboard';

export function DashboardStatCards() {
  const { data } = useDashboardSummaryQuery();

  return (
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      <Card>
        <CardHeader>
          <CardDescription>Active clients</CardDescription>
          <CardTitle className='text-2xl'>{data.activeClientsCount}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>Active projects</CardDescription>
          <CardTitle className='text-2xl'>{data.activeProjectsCount}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>Outstanding invoices</CardDescription>
          <CardTitle className='text-2xl'>{data.outstandingInvoicesCount}</CardTitle>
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
