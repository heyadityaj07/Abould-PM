import { parseAsInteger } from 'nuqs/server';
import { getSortingStateParser } from '@/lib/parsers';
import { CLIENT_SORTABLE_COLUMNS } from '@/features/clients/lib/sortable-columns';
import type { Client } from '@/features/clients/schemas/client';

export const clientsSearchParamsShape = {
  page: parseAsInteger.withDefault(1),
  perPage: parseAsInteger.withDefault(10),
  sort: getSortingStateParser<Client>(CLIENT_SORTABLE_COLUMNS).withDefault([
    { id: 'companyName', desc: false }
  ])
};

export interface ClientsSearchParams {
  page: number;
  perPage: number;
  sort: { id: string; desc: boolean }[];
}
