import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import PageContainer from '@/components/layout/page-container';
import { getQueryClient } from '@/lib/query-client';
import { DashboardStatCards } from '@/features/dashboard/components/dashboard-stat-cards';
import { IncomeTrendChart } from '@/features/dashboard/components/income-trend-chart';
import { ExpenseBreakdownChart } from '@/features/dashboard/components/expense-breakdown-chart';
import { dashboardKeys } from '@/features/dashboard/hooks/use-dashboard';
import { getDashboardSummary } from '@/features/dashboard/services/dashboard-service';

export default async function Dashboard() {
  const queryClient = getQueryClient();
  void queryClient.prefetchQuery({
    queryKey: dashboardKeys.summary(),
    queryFn: getDashboardSummary
  });

  return (
    <PageContainer
      pageTitle='Dashboard'
      pageDescription='At-a-glance view of clients, projects, and finances.'
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense
          fallback={
            <div className='space-y-4'>
              <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
                <Skeleton className='h-24' />
                <Skeleton className='h-24' />
                <Skeleton className='h-24' />
                <Skeleton className='h-24' />
              </div>
              <div className='grid gap-4 lg:grid-cols-3'>
                <Skeleton className='h-80 lg:col-span-2' />
                <Skeleton className='h-80' />
              </div>
            </div>
          }
        >
          <div className='space-y-4'>
            <DashboardStatCards />
            <div className='grid gap-4 lg:grid-cols-3'>
              <IncomeTrendChart />
              <ExpenseBreakdownChart />
            </div>
          </div>
        </Suspense>
      </HydrationBoundary>
    </PageContainer>
  );
}
