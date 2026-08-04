'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { ClientFormSheet } from '@/features/clients/components/client-form-sheet';
import { useArchiveClient } from '@/features/clients/hooks/use-clients';
import type { Client, ClientStatus } from '@/features/clients/schemas/client';

const statusVariant: Record<ClientStatus, 'default' | 'secondary' | 'outline'> = {
  Active: 'default',
  Inactive: 'secondary',
  Archived: 'outline'
};

function ClientRowActions({ client }: { client: Client }) {
  const archiveMutation = useArchiveClient();

  return (
    <div className='flex justify-end gap-2'>
      <ClientFormSheet
        client={client}
        trigger={
          <Button variant='ghost' size='icon-sm'>
            <Icons.edit className='size-4' />
            <span className='sr-only'>Edit client</span>
          </Button>
        }
      />
      <Button
        variant='ghost'
        size='icon-sm'
        disabled={client.status === 'Archived' || archiveMutation.isPending}
        onClick={() => archiveMutation.mutate(client.id)}
      >
        <Icons.trash className='size-4' />
        <span className='sr-only'>Archive client</span>
      </Button>
    </div>
  );
}

export const clientColumns: ColumnDef<Client>[] = [
  {
    accessorKey: 'companyName',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Company' />
  },
  {
    accessorKey: 'name',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Contact' />
  },
  {
    accessorKey: 'email',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Email' />
  },
  {
    accessorKey: 'preferredCurrency',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Currency' />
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
    cell: ({ row }) => <ClientRowActions client={row.original} />
  }
];
