import { createSearchParamsCache } from 'nuqs/server';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { getQueryClient } from '@/lib/query-client';
import { incomeColumns } from '@/features/income/components/income-table-columns';
import { IncomeFormSheet } from '@/features/income/components/income-form-sheet';
import { IncomeTable } from '@/features/income/components/income-table';
import { incomeKeys } from '@/features/income/hooks/use-income';
import { incomeService } from '@/features/income/services/income-service';
import { incomeSearchParamsShape } from '@/features/income/lib/search-params';

const searchParamsCache = createSearchParamsCache(incomeSearchParamsShape);

export default async function IncomePage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParamsCache.parse(await searchParams);

  const queryClient = getQueryClient();
  void queryClient.prefetchQuery({
    queryKey: incomeKeys.list(params),
    queryFn: () => incomeService.list(params)
  });

  return (
    <PageContainer
      pageTitle='Income'
      pageDescription='Track money received by the agency.'
      pageHeaderAction={
        <IncomeFormSheet
          trigger={
            <Button>
              <Icons.add className='mr-2 size-4' />
              Record income
            </Button>
          }
        />
      }
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<DataTableSkeleton columnCount={incomeColumns.length} />}>
          <IncomeTable />
        </Suspense>
      </HydrationBoundary>
    </PageContainer>
  );
}
