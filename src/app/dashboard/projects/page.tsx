import { createSearchParamsCache } from 'nuqs/server';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { getQueryClient } from '@/lib/query-client';
import { clientKeys } from '@/features/clients/hooks/use-clients';
import { clientService } from '@/features/clients/services/client-service';
import { projectColumns } from '@/features/projects/components/project-table-columns';
import { ProjectFormSheet } from '@/features/projects/components/project-form-sheet';
import { ProjectsTable } from '@/features/projects/components/projects-table';
import { projectKeys } from '@/features/projects/hooks/use-projects';
import { projectService } from '@/features/projects/services/project-service';
import { projectsSearchParamsShape } from '@/features/projects/lib/search-params';

const searchParamsCache = createSearchParamsCache(projectsSearchParamsShape);

export default async function ProjectsPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParamsCache.parse(await searchParams);

  const queryClient = getQueryClient();
  void queryClient.prefetchQuery({
    queryKey: projectKeys.list(params),
    queryFn: () => projectService.list(params)
  });
  void queryClient.prefetchQuery({
    queryKey: clientKeys.options(),
    queryFn: clientService.options
  });

  return (
    <PageContainer
      pageTitle='Projects'
      pageDescription='Track the engagements Abould is running for each client.'
      pageHeaderAction={
        <ProjectFormSheet
          trigger={
            <Button>
              <Icons.add className='mr-2 size-4' />
              Add project
            </Button>
          }
        />
      }
    >
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<DataTableSkeleton columnCount={projectColumns.length} />}>
          <ProjectsTable />
        </Suspense>
      </HydrationBoundary>
    </PageContainer>
  );
}
