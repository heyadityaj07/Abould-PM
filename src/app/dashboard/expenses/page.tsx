import { createSearchParamsCache } from 'nuqs/server';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { getQueryClient } from '@/lib/query-client';
import { expenseColumns } from '@/features/expenses/components/expense-table-columns';
import { ExpenseFormSheet } from '@/features/expenses/components/expense-form-sheet';
import { ExpensesTable } from '@/features/expenses/components/expenses-table';
import { expenseKeys } from '@/features/expenses/hooks/use-expenses';
import { expenseService } from '@/features/expenses/services/expense-service';
import { expensesSearchParamsShape } from '@/features/expenses/lib/search-params';

const searchParamsCache = createSearchParamsCache(expensesSearchParamsShape);

export default async function ExpensesPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParamsCache.parse(await searchParams);

  const queryClient = getQueryClient();
  void queryClient.prefetchQuery({
    queryKey: expenseKeys.list(params),
    queryFn: () => expenseService.list(params)
  });

  return (
    <PageContainer
      pageTitle='Expenses'
      pageDescription='Track money spent by the agency.'
      pageHeaderAction={
        <ExpenseFormSheet
          trigger={
            <Button>
              <Icons.add className='mr-2 size-4' />
              Record expense
            </Button>
          }
        />
      }
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<DataTableSkeleton columnCount={expenseColumns.length} />}>
          <ExpensesTable />
        </Suspense>
      </HydrationBoundary>
    </PageContainer>
  );
}
