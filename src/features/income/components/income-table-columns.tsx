'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { useArchiveIncome } from '@/features/income/hooks/use-income';
import type { Income, IncomeStatus } from '@/features/income/schemas/income';

const statusVariant: Record<IncomeStatus, 'default' | 'secondary' | 'outline'> = {
  Recorded: 'default',
  Verified: 'secondary',
  Archived: 'outline'
};

function IncomeRowActions({ income }: { income: Income }) {
  const archiveMutation = useArchiveIncome();
  const isArchived = income.status === 'Archived';

  return (
    <div className='flex justify-end'>
      <Button
        variant='ghost'
        size='icon-sm'
        disabled={isArchived || archiveMutation.isPending}
        onClick={() => archiveMutation.mutate(income.id)}
      >
        <Icons.trash className='size-4' />
        <span className='sr-only'>Archive income</span>
      </Button>
    </div>
  );
}

export const incomeColumns: ColumnDef<Income>[] = [
  {
    accessorKey: 'transactionDate',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Date' />
  },
  {
    accessorKey: 'clientName',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Client' />
  },
  {
    accessorKey: 'originalCurrency',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Amount' />,
    cell: ({ row }) => `${row.original.originalAmount} ${row.original.originalCurrency}`
  },
  {
    id: 'netAmount',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Net' />,
    cell: ({ row }) => `${row.original.netAmount.toFixed(2)} ${row.original.convertedCurrency}`
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Status' />,
    cell: ({ row }) => {
      const status = row.original.status;
      return <Badge variant={statusVariant[status]}>{status}</Badge>;
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => <IncomeRowActions income={row.original} />
  }
];
