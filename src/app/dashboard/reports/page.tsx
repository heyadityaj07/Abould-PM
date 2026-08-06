import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import PageContainer from '@/components/layout/page-container';
import { getQueryClient } from '@/lib/query-client';
import { ReportSummaryCards } from '@/features/reports/components/report-summary-cards';
import { IncomeExpenseChart } from '@/features/reports/components/income-expense-chart';
import { reportKeys } from '@/features/reports/hooks/use-reports';
import { getReportSummary } from '@/features/reports/services/report-service';

export default async function ReportsPage() {
  const queryClient = getQueryClient();
  void queryClient.prefetchQuery({
    queryKey: reportKeys.summary(),
    queryFn: getReportSummary
  });

  return (
    <PageContainer
      pageTitle='Reports'
      pageDescription='Financial summary across all income and expenses.'
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<Skeleton className='h-64 w-full' />}>
          <div className='space-y-4'>
            <ReportSummaryCards />
            <IncomeExpenseChart />
          </div>
        </Suspense>
      </HydrationBoundary>
    </PageContainer>
  );
}
