import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { invoiceService } from '@/features/invoices/services/invoice-service';
import type {
  InvoiceFormValues,
  InvoiceItemFormValues,
  InvoiceStatus
} from '@/features/invoices/schemas/invoice';
import type { InvoicesSearchParams } from '@/features/invoices/lib/search-params';

export const invoiceKeys = {
  all: ['invoices'] as const,
  lists: () => [...invoiceKeys.all, 'list'] as const,
  list: (params: InvoicesSearchParams) => [...invoiceKeys.lists(), params] as const,
  detail: (id: string) => [...invoiceKeys.all, 'detail', id] as const,
  items: (id: string) => [...invoiceKeys.all, 'items', id] as const
};

export function useInvoicesQuery(params: InvoicesSearchParams) {
  return useSuspenseQuery({
    queryKey: invoiceKeys.list(params),
    queryFn: () => invoiceService.list(params)
  });
}

export function useInvoiceItemsQuery(invoiceId: string) {
  return useQuery({
    queryKey: invoiceKeys.items(invoiceId),
    queryFn: () => invoiceService.items(invoiceId),
    enabled: Boolean(invoiceId)
  });
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ data, items }: { data: InvoiceFormValues; items: InvoiceItemFormValues[] }) =>
      invoiceService.create(data, items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      toast.success('Invoice created.');
    },
    onError: () => toast.error('Unable to create invoice.')
  });
}

export function useUpdateInvoiceStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: InvoiceStatus }) =>
      invoiceService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      toast.success('Invoice status updated.');
    },
    onError: () => toast.error('Unable to update invoice status.')
  });
}

export function useMarkInvoicePdfGenerated() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => invoiceService.markPdfGenerated(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
    },
    onError: () => toast.error('Unable to update invoice after PDF generation.')
  });
}
