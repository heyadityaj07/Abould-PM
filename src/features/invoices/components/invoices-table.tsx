'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { DataTableViewOptions } from '@/components/ui/table/data-table-view-options';
import { useDataTable } from '@/hooks/use-data-table';
import { invoiceColumns } from '@/features/invoices/components/invoice-table-columns';
import { useInvoicesQuery } from '@/features/invoices/hooks/use-invoices';
import { useInvoicesSearchParams } from '@/features/invoices/hooks/use-invoices-search-params';

export function InvoicesTable() {
  const [searchParams] = useInvoicesSearchParams();
  const { data } = useInvoicesQuery(searchParams);

  const { table } = useDataTable({
    columns: invoiceColumns,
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
