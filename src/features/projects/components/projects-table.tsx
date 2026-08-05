'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { DataTableViewOptions } from '@/components/ui/table/data-table-view-options';
import { useDataTable } from '@/hooks/use-data-table';
import { projectColumns } from '@/features/projects/components/project-table-columns';
import { useProjectsQuery } from '@/features/projects/hooks/use-projects';
import { useProjectsSearchParams } from '@/features/projects/hooks/use-projects-search-params';

export function ProjectsTable() {
  const [searchParams] = useProjectsSearchParams();
  const { data } = useProjectsQuery(searchParams);

  const { table } = useDataTable({
    columns: projectColumns,
    data: data.data,
    pageCount: data.pageCount,
    getRowId: (row) => row.id,
    initialState: { sorting: searchParams.sort }
  });

  return (
    <DataTable table={table}>
      <DataTableToolbar table={table}>
        <DataTableViewOptions table={table} />
      </DataTableToolbar>
    </DataTable>
  );
}
