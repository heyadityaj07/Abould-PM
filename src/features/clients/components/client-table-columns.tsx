'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { ClientFormSheet } from '@/features/clients/components/client-form-sheet';
import { useArchiveClient, useUpdateClientStatus } from '@/features/clients/hooks/use-clients';
import { clientStatuses, type Client, type ClientStatus } from '@/features/clients/schemas/client';

const statusVariant: Record<ClientStatus, 'default' | 'secondary' | 'outline'> = {
  Active: 'default',
  Inactive: 'secondary',
  Archived: 'outline'
};

// "Archived" isn't assignable from here — the dedicated Archive button below
// handles that (and stamps archivedAt/archivedBy). This dropdown exists so an
// already-archived client can be restored to Active/Inactive, which the
// Archive button alone can't undo.
const assignableStatuses = clientStatuses.filter((status) => status !== 'Archived');

function ClientRowActions({ client }: { client: Client }) {
  const updateStatusMutation = useUpdateClientStatus(client.id);
  const archiveMutation = useArchiveClient();
  const isArchived = client.status === 'Archived';

  return (
    <div className='flex justify-end gap-2'>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant='ghost' size='icon-sm' />}>
          <Icons.ellipsis className='size-4' />
          <span className='sr-only'>Change status</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          {assignableStatuses.map((status) => (
            <DropdownMenuItem
              key={status}
              disabled={status === client.status || updateStatusMutation.isPending}
              onClick={() => updateStatusMutation.mutate(status)}
            >
              {status}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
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
        disabled={isArchived || archiveMutation.isPending}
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
