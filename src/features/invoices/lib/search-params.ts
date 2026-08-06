import { parseAsInteger } from 'nuqs/server';
import { getSortingStateParser } from '@/lib/parsers';
import { INVOICE_SORTABLE_COLUMNS } from '@/features/invoices/lib/sortable-columns';
import type { Invoice } from '@/features/invoices/schemas/invoice';

export const invoicesSearchParamsShape = {
  page: parseAsInteger.withDefault(1),
  perPage: parseAsInteger.withDefault(10),
  sort: getSortingStateParser<Invoice>(INVOICE_SORTABLE_COLUMNS).withDefault([
    { id: 'issueDate', desc: true }
  ])
};

export interface InvoicesSearchParams {
  page: number;
  perPage: number;
  sort: { id: string; desc: boolean }[];
}
