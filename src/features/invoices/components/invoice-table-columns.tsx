'use client';

import * as React from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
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
import { getClient } from '@/repositories/clients';
import { getInvoiceItems } from '@/repositories/invoice-items';
import { generateInvoicePdf } from '@/features/invoices/lib/generate-invoice-pdf';
import {
  useMarkInvoicePdfGenerated,
  useUpdateInvoiceStatus
} from '@/features/invoices/hooks/use-invoices';
import {
  invoiceStatuses,
  type Invoice,
  type InvoiceStatus
} from '@/features/invoices/schemas/invoice';

const statusVariant: Record<InvoiceStatus, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  Draft: 'outline',
  Generated: 'secondary',
  Sent: 'default',
  Paid: 'default',
  Cancelled: 'destructive',
  Archived: 'outline'
};

const assignableStatuses = invoiceStatuses.filter((status) => status !== 'Draft');

function InvoiceRowActions({ invoice }: { invoice: Invoice }) {
  const updateStatusMutation = useUpdateInvoiceStatus();
  const markPdfGeneratedMutation = useMarkInvoicePdfGenerated();
  const [isDownloading, setIsDownloading] = React.useState(false);
  const isArchived = invoice.status === 'Archived';

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const [client, items] = await Promise.all([
        getClient(invoice.clientId),
        getInvoiceItems(invoice.id)
      ]);
      if (!client) throw new Error('Client not found');
      generateInvoicePdf(invoice, items, client);
      if (invoice.status === 'Draft') {
        await markPdfGeneratedMutation.mutateAsync(invoice.id);
      }
    } catch {
      toast.error('Unable to generate PDF.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className='flex justify-end gap-2'>
      <Button variant='ghost' size='icon-sm' disabled={isDownloading} onClick={handleDownload}>
        <Icons.download className='size-4' />
        <span className='sr-only'>Download PDF</span>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant='ghost' size='icon-sm' disabled={isArchived} />}
        >
          <Icons.ellipsis className='size-4' />
          <span className='sr-only'>Change status</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          {assignableStatuses.map((status) => (
            <DropdownMenuItem
              key={status}
              disabled={status === invoice.status || updateStatusMutation.isPending}
              onClick={() => updateStatusMutation.mutate({ id: invoice.id, status })}
            >
              {status}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export const invoiceColumns: ColumnDef<Invoice>[] = [
  {
    accessorKey: 'invoiceNumber',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Invoice #' />
  },
  {
    accessorKey: 'issueDate',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Issue date' />
  },
  {
    accessorKey: 'clientName',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Client' />
  },
  {
    id: 'totalAmount',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Total' />,
    cell: ({ row }) => `${row.original.totalAmount.toFixed(2)} ${row.original.currency}`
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
    cell: ({ row }) => <InvoiceRowActions invoice={row.original} />
  }
];
