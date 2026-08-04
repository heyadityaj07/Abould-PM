import { createSearchParamsCache } from 'nuqs/server';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { getQueryClient } from '@/lib/query-client';
import { clientColumns } from '@/features/clients/components/client-table-columns';
import { ClientFormSheet } from '@/features/clients/components/client-form-sheet';
import { ClientsTable } from '@/features/clients/components/clients-table';
import { clientKeys } from '@/features/clients/hooks/use-clients';
import { clientService } from '@/features/clients/services/client-service';
import { clientsSearchParamsShape } from '@/features/clients/lib/search-params';

const searchParamsCache = createSearchParamsCache(clientsSearchParamsShape);

export default async function ClientsPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParamsCache.parse(await searchParams);

  const queryClient = getQueryClient();
  void queryClient.prefetchQuery({
    queryKey: clientKeys.list(params),
    queryFn: () => clientService.list(params)
  });

  return (
    <PageContainer
      pageTitle='Clients'
      pageDescription='Manage the organizations and individuals Abould works with.'
      pageHeaderAction={
        <ClientFormSheet
          trigger={
            <Button>
              <Icons.add className='mr-2 size-4' />
              Add client
            </Button>
          }
        />
      }
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<DataTableSkeleton columnCount={clientColumns.length} />}>
          <ClientsTable />
        </Suspense>
      </HydrationBoundary>
    </PageContainer>
  );
}
