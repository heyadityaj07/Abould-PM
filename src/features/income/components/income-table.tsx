'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { DataTableViewOptions } from '@/components/ui/table/data-table-view-options';
import { useDataTable } from '@/hooks/use-data-table';
import { incomeColumns } from '@/features/income/components/income-table-columns';
import { useIncomeQuery } from '@/features/income/hooks/use-income';
import { useIncomeSearchParams } from '@/features/income/hooks/use-income-search-params';

export function IncomeTable() {
  const [searchParams] = useIncomeSearchParams();
  const { data } = useIncomeQuery(searchParams);

  const { table } = useDataTable({
    columns: incomeColumns,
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
