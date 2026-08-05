'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { DataTableViewOptions } from '@/components/ui/table/data-table-view-options';
import { useDataTable } from '@/hooks/use-data-table';
import { expenseColumns } from '@/features/expenses/components/expense-table-columns';
import { useExpensesQuery } from '@/features/expenses/hooks/use-expenses';
import { useExpensesSearchParams } from '@/features/expenses/hooks/use-expenses-search-params';

export function ExpensesTable() {
  const [searchParams] = useExpensesSearchParams();
  const { data } = useExpensesQuery(searchParams);

  const { table } = useDataTable({
    columns: expenseColumns,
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
