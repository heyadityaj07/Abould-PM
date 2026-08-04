'use client';

import { parseAsInteger, useQueryStates } from 'nuqs';
import { getSortingStateParser } from '@/lib/parsers';
import { CLIENT_SORTABLE_COLUMNS } from '@/features/clients/lib/sortable-columns';
import type { Client } from '@/features/clients/schemas/client';

export function useClientsSearchParams() {
  return useQueryStates({
    page: parseAsInteger.withDefault(1),
    perPage: parseAsInteger.withDefault(10),
    sort: getSortingStateParser<Client>(CLIENT_SORTABLE_COLUMNS).withDefault([
      { id: 'companyName', desc: false }
    ])
  });
}
