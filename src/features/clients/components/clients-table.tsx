'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { DataTableViewOptions } from '@/components/ui/table/data-table-view-options';
import { useDataTable } from '@/hooks/use-data-table';
import { clientColumns } from '@/features/clients/components/client-table-columns';
import { useClientsQuery } from '@/features/clients/hooks/use-clients';
import { useClientsSearchParams } from '@/features/clients/hooks/use-clients-search-params';

export function ClientsTable() {
  const [searchParams] = useClientsSearchParams();
  const { data } = useClientsQuery(searchParams);

  const { table } = useDataTable({
    columns: clientColumns,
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
