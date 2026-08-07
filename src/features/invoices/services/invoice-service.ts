import {
  createInvoice,
  getInvoice,
  getInvoices,
  markInvoicePdfGenerated,
  updateInvoiceStatus
} from '@/repositories/invoices';
import { getInvoiceItems } from '@/repositories/invoice-items';
import type {
  InvoiceFormValues,
  InvoiceItemFormValues,
  InvoiceStatus
} from '@/features/invoices/schemas/invoice';
import type { InvoicesSearchParams } from '@/features/invoices/lib/search-params';

export const invoiceService = {
  list: (params: InvoicesSearchParams) => getInvoices(params),
  get: getInvoice,
  items: getInvoiceItems,
  create: (data: InvoiceFormValues, items: InvoiceItemFormValues[]) => createInvoice(data, items),
  updateStatus: (id: string, status: InvoiceStatus) => updateInvoiceStatus(id, status),
  markPdfGenerated: (id: string) => markInvoicePdfGenerated(id)
};
