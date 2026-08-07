import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import PageContainer from '@/components/layout/page-container';
import { getQueryClient } from '@/lib/query-client';
import { DashboardStatCards } from '@/features/dashboard/components/dashboard-stat-cards';
import { IncomeExpenseChart } from '@/features/reports/components/income-expense-chart';
import { dashboardKeys } from '@/features/dashboard/hooks/use-dashboard';
import { getDashboardSummary } from '@/features/dashboard/services/dashboard-service';
import { reportKeys } from '@/features/reports/hooks/use-reports';
import { getReportSummary } from '@/features/reports/services/report-service';

export default async function Dashboard() {
  const queryClient = getQueryClient();
  void queryClient.prefetchQuery({
    queryKey: dashboardKeys.summary(),
    queryFn: getDashboardSummary
  });
  void queryClient.prefetchQuery({
    queryKey: reportKeys.summary(),
    queryFn: getReportSummary
  });

  return (
    <PageContainer
      pageTitle='Dashboard'
      pageDescription='At-a-glance view of clients, projects, and finances.'
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<Skeleton className='h-64 w-full' />}>
          <div className='space-y-4'>
            <DashboardStatCards />
            <IncomeExpenseChart />
          </div>
        </Suspense>
      </HydrationBoundary>
    </PageContainer>
  );
}
