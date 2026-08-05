'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { useArchiveExpense } from '@/features/expenses/hooks/use-expenses';
import type { Expense, ExpenseStatus } from '@/features/expenses/schemas/expense';

const statusVariant: Record<ExpenseStatus, 'default' | 'secondary' | 'outline'> = {
  Recorded: 'default',
  Verified: 'secondary',
  Archived: 'outline'
};

function ExpenseRowActions({ expense }: { expense: Expense }) {
  const archiveMutation = useArchiveExpense();
  const isArchived = expense.status === 'Archived';

  return (
    <div className='flex justify-end'>
      <Button
        variant='ghost'
        size='icon-sm'
        disabled={isArchived || archiveMutation.isPending}
        onClick={() => archiveMutation.mutate(expense.id)}
      >
        <Icons.trash className='size-4' />
        <span className='sr-only'>Archive expense</span>
      </Button>
    </div>
  );
}

export const expenseColumns: ColumnDef<Expense>[] = [
  {
    accessorKey: 'expenseDate',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Date' />
  },
  {
    accessorKey: 'clientName',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Client' />
  },
  {
    accessorKey: 'recipient',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Recipient' />
  },
  {
    accessorKey: 'originalCurrency',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Currency' />,
    cell: ({ row }) => `${row.original.originalAmount} ${row.original.originalCurrency}`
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
    cell: ({ row }) => <ExpenseRowActions expense={row.original} />
  }
];
