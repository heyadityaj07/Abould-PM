import { createSearchParamsCache } from 'nuqs/server';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { getQueryClient } from '@/lib/query-client';
import { invoiceColumns } from '@/features/invoices/components/invoice-table-columns';
import { InvoiceFormSheet } from '@/features/invoices/components/invoice-form-sheet';
import { InvoicesTable } from '@/features/invoices/components/invoices-table';
import { invoiceKeys } from '@/features/invoices/hooks/use-invoices';
import { invoiceService } from '@/features/invoices/services/invoice-service';
import { invoicesSearchParamsShape } from '@/features/invoices/lib/search-params';

const searchParamsCache = createSearchParamsCache(invoicesSearchParamsShape);

export default async function InvoicesPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParamsCache.parse(await searchParams);

  const queryClient = getQueryClient();
  void queryClient.prefetchQuery({
    queryKey: invoiceKeys.list(params),
    queryFn: () => invoiceService.list(params)
  });

  return (
    <PageContainer
      pageTitle='Invoices'
      pageDescription='Bill clients and track invoice status.'
      pageHeaderAction={
        <InvoiceFormSheet
          trigger={
            <Button>
              <Icons.add className='mr-2 size-4' />
              Create invoice
            </Button>
          }
        />
      }
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<DataTableSkeleton columnCount={invoiceColumns.length} />}>
          <InvoicesTable />
        </Suspense>
      </HydrationBoundary>
    </PageContainer>
  );
}
